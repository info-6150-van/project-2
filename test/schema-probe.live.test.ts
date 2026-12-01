/** Guard: both structured-output schemas must compile in the API's grammar compiler (size limit). Skipped without a key; costs < US$0.01. */
import Anthropic from '@anthropic-ai/sdk'
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod'
import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { writeFileSync } from 'node:fs'
import { contractFactsSchema, draftProposalSchema } from '../src/lib/schema'

const candidates: [string, z.ZodType][] = [
  ['contractFacts', contractFactsSchema],
  ['draftProposal', draftProposalSchema],
]

describe.skipIf(process.env.RUN_LIVE !== '1' || !process.env.ANTHROPIC_API_KEY)('schema probe', () => {
  it('reports which shapes compile', { timeout: 120_000 }, async () => {
    const client = new Anthropic()
    const results: string[] = []
    for (const [name, schema] of candidates) {
      try {
        await client.messages.create({ model: 'claude-haiku-5-5', max_tokens: 32, messages: [{ role: 'user', content: '输出一个各字段为空值的对象。' }], output_config: { format: zodOutputFormat(schema as never) } })
        results.push(`PASS  ${name}`)
      } catch (e) {
        const msg = e instanceof Anthropic.APIError ? `${e.status} ${e.message.slice(0, 110)}` : String(e)
        results.push(`FAIL  ${name}: ${msg}`)
      }
    }
    console.log('\n' + results.join('\n'))
    if (process.env.PROBE_OUT) writeFileSync(process.env.PROBE_OUT, results.join('\n') + '\n')
    expect(results.filter((r) => r.startsWith('FAIL')), results.join('\n')).toEqual([])
  })
})
