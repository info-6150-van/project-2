import { timingSafeEqual } from 'node:crypto'
import Anthropic from '@anthropic-ai/sdk'

export class HttpError extends Error {
  status: number
  detail: string | undefined
  constructor(status: number, message: string, detail?: string) {
    super(message)
    this.status = status
    this.detail = detail
  }
}

export const json = (data: unknown, status = 200): Response =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } })

export async function readJson<T>(request: Request, maxBytes: number): Promise<T> {
  const declared = Number(request.headers.get('content-length') ?? 0)
  if (declared > maxBytes) throw new HttpError(413, '请求体过大，请减少或压缩文件')
  const text = await request.text()
  if (Buffer.byteLength(text, 'utf8') > maxBytes) throw new HttpError(413, '请求体过大，请减少或压缩文件')
  try { return JSON.parse(text) as T } catch { throw new HttpError(400, '请求格式错误') }
}

export function accessCodeRequired(): boolean { return !!process.env.DRAFT_ACCESS_CODE }

export function checkAccessCode(code: string | null | undefined): void {
  const expected = process.env.DRAFT_ACCESS_CODE
  if (!expected) {
    if (process.env.VERCEL_ENV === 'production') throw new HttpError(503, '服务尚未配置访问码（DRAFT_ACCESS_CODE）')
    return
  }
  const a = Buffer.from(code ?? ''), b = Buffer.from(expected)
  if (a.length !== b.length || !timingSafeEqual(a, b)) throw new HttpError(401, '访问码错误')
}

/** Status and JSON body for an error, shared by plain responses and streamed error events. */
export function errorPayload(e: unknown): { status: number; error: string; detail?: string } {
  if (e instanceof HttpError) return { status: e.status, error: e.message, detail: e.detail }
  if (e instanceof Anthropic.RateLimitError) return { status: 429, error: '模型服务繁忙，请稍后重试' }
  if (e instanceof Anthropic.AuthenticationError) return { status: 500, error: '服务端模型密钥无效' }
  if (e instanceof Anthropic.BadRequestError) return { status: 400, error: `模型请求被拒绝：${e.message}` }
  if (e instanceof Anthropic.APIConnectionError) return { status: 502, error: '无法连接模型服务，请稍后重试' }
  if (e instanceof Anthropic.APIError) return { status: 502, error: `模型服务错误（${e.status ?? '未知'}）` }
  console.error(e)
  return { status: 500, error: '服务器内部错误' }
}

function errorResponse(e: unknown): Response {
  const { status, ...body } = errorPayload(e)
  return json(body, status)
}

export function handle(fn: (request: Request) => Promise<Response>): (request: Request) => Promise<Response> {
  return async (request) => {
    try { return await fn(request) } catch (e) { return errorResponse(e) }
  }
}
