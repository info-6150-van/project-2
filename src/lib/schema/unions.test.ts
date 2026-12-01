import { describe, expect, it } from 'vitest'
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod'
import { contractFactsSchema, draftProposalSchema } from './index'

/** The API allows at most 16 nullable or union-typed parameters per structured-output schema. */
const LIMIT = 16

function unionPaths(schema: unknown, path = '', out: string[] = []): string[] {
  if (!schema || typeof schema !== 'object') return out
  const s = schema as Record<string, unknown>
  if (Array.isArray(s.anyOf) || Array.isArray(s.oneOf) || Array.isArray(s.type)) out.push(path || '<root>')
  if (s.properties && typeof s.properties === 'object') for (const [k, v] of Object.entries(s.properties as Record<string, unknown>)) unionPaths(v, path ? `${path}.${k}` : k, out)
  if (s.items) unionPaths(s.items, `${path}[]`, out)
  for (const key of ['anyOf', 'oneOf'] as const) if (Array.isArray(s[key])) for (const v of s[key] as unknown[]) unionPaths(v, path, out)
  if (s.$defs && typeof s.$defs === 'object') for (const [k, v] of Object.entries(s.$defs as Record<string, unknown>)) unionPaths(v, `$defs.${k}`, out)
  return out
}

const sent = (schema: Parameters<typeof zodOutputFormat>[0]) => (zodOutputFormat(schema) as unknown as { schema: unknown }).schema

describe('structured-output schemas stay under the API union limit', () => {
  for (const [name, schema] of [['contractFacts', contractFactsSchema], ['draftProposal', draftProposalSchema]] as const) {
    it(`${name}: at most ${LIMIT} union-typed parameters`, () => {
      const paths = unionPaths(sent(schema))
      console.log(`[unions] ${name}: ${paths.length}\n  ${paths.join('\n  ')}`)
      expect(paths.length, paths.join(', ')).toBeLessThanOrEqual(LIMIT)
    })
  }
})
