import Anthropic from '@anthropic-ai/sdk'
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod'
import type { z } from 'zod'
import { HttpError } from './http.js'

/** Extraction is mechanical reading, so it runs on Haiku; drafting is the product, so it runs on Opus. */
export const MODELS = { extract: 'claude-haiku-5-5', draft: 'claude-opus-5-5' } as const
export type ModelTask = keyof typeof MODELS

let cached: Anthropic | undefined
export function anthropic(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY) throw new HttpError(503, '服务尚未配置模型密钥（ANTHROPIC_API_KEY）')
  return (cached ??= new Anthropic({ timeout: 280_000, maxRetries: 1 }))
}

export interface Usage { model: string; inputTokens: number; outputTokens: number; cacheReadTokens: number; cacheWriteTokens: number }

export interface StructuredCall<T> {
  task: ModelTask
  schema: z.ZodType<T>
  system: Anthropic.Beta.BetaTextBlockParam[]
  content: Anthropic.Beta.BetaContentBlockParam[]
  effort: 'low' | 'medium' | 'high'
  maxTokens?: number
  /** Aborts the model request (e.g. when the client went away). */
  signal?: AbortSignal
}

export type StructuredEvent<T> = { type: 'delta'; text: string } | { type: 'done'; output: T; usage: Usage }

const MOCK_USAGE: Usage = { model: 'mock', inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0 }
const mockEnabled = () => process.env.DERUN_MOCK_MODEL === '1' && process.env.VERCEL_ENV !== 'production'
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function mocked<T>(call: StructuredCall<T>): Promise<T> {
  const { mockOutput } = await import('./mock.js')
  return call.schema.parse(mockOutput(call.schema))
}

function params<T>(call: StructuredCall<T>) {
  return {
    model: MODELS[call.task],
    max_tokens: call.maxTokens ?? 16000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default' as const,
    system: call.system,
    messages: [{ role: 'user' as const, content: call.content }],
    output_config: { effort: call.effort, format: zodOutputFormat(call.schema) },
  }
}

/** The parts of a finished message the callers need; the SDK's parsed message satisfies it structurally. */
interface Finished<T> {
  stop_reason: Anthropic.Beta.BetaMessage['stop_reason']
  stop_details: Anthropic.Beta.BetaMessage['stop_details']
  parsed_output: T | null
  model: string
  usage: Pick<Anthropic.Beta.BetaUsage, 'input_tokens' | 'output_tokens' | 'cache_read_input_tokens' | 'cache_creation_input_tokens'>
}

function finish<T>(res: Finished<T>): { output: T; usage: Usage } {
  if (res.stop_reason === 'refusal') throw new HttpError(422, '模型拒绝处理该请求', res.stop_details?.explanation ?? undefined)
  if (res.stop_reason === 'max_tokens') throw new HttpError(502, '模型输出超出长度限制，请减少文件页数后重试')
  if (!res.parsed_output) throw new HttpError(502, '模型未返回可解析的结构化结果，请重试')
  return {
    output: res.parsed_output,
    usage: {
      model: res.model,
      inputTokens: res.usage.input_tokens,
      outputTokens: res.usage.output_tokens,
      cacheReadTokens: res.usage.cache_read_input_tokens ?? 0,
      cacheWriteTokens: res.usage.cache_creation_input_tokens ?? 0,
    },
  }
}

export async function callStructured<T>(call: StructuredCall<T>): Promise<{ output: T; usage: Usage }> {
  if (mockEnabled()) {
    await sleep(1500)
    return { output: await mocked(call), usage: MOCK_USAGE }
  }
  const res = await anthropic().beta.messages.parse(params(call), { signal: call.signal })
  return finish(res)
}

/** Like callStructured, but yields the model's JSON text as it is written, then the parsed result. */
export async function* streamStructured<T>(call: StructuredCall<T>): AsyncGenerator<StructuredEvent<T>> {
  if (mockEnabled()) {
    const output = await mocked(call)
    const text = JSON.stringify(output)
    const pace = Number(process.env.DERUN_MOCK_DELAY_MS) || 15
    for (let i = 0; i < text.length; i += 64) {
      if (call.signal?.aborted) return
      await sleep(pace)
      yield { type: 'delta', text: text.slice(i, i + 64) }
    }
    yield { type: 'done', output, usage: MOCK_USAGE }
    return
  }
  const stream = anthropic().beta.messages.stream(params(call), { signal: call.signal })
  for await (const event of stream) {
    if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') yield { type: 'delta', text: event.delta.text }
  }
  const final = await stream.finalMessage()
  const { output, usage } = finish<T>({ ...final, parsed_output: final.parsed_output as T | null })
  yield { type: 'done', output, usage }
}
