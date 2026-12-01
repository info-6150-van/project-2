import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { POST as extract } from './extract'
import { contractFactsSchema } from '../src/lib/schema'
import { buildContractDocx } from '../test/fixtures/contractDocx'
import { buildContractPdf } from '../test/fixtures/contractPdf'
import { DOCX_MIME } from '../test/fixtures/housingSale'

/** 1x1 transparent PNG. */
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
const post = (body: unknown) => new Request('http://localhost/api/extract', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })

let envBefore: NodeJS.ProcessEnv
beforeEach(() => {
  envBefore = { ...process.env }
  delete process.env.DRAFT_ACCESS_CODE
  delete process.env.VERCEL_ENV
  process.env.DERUN_MOCK_MODEL = '1'
})
afterEach(() => {
  for (const key of Object.keys(process.env)) if (!(key in envBefore)) delete process.env[key]
  Object.assign(process.env, envBefore)
})

describe('POST /api/extract (mock model)', () => {
  it('rejects an unsupported file type before touching the model', async () => {
    const res = await extract(post({ files: [{ name: 'a.txt', mediaType: 'text/plain', data: 'aGk=' }], description: '' }))
    expect(res.status).toBe(400)
  })

  it('returns facts plus a quote check per quoted clause, using each file\'s text layer', async () => {
    const files = [
      { name: 'contract.docx', mediaType: DOCX_MIME, kind: 'contract', data: (await buildContractDocx()).toString('base64') },
      { name: 'contract.pdf', mediaType: 'application/pdf', data: buildContractPdf().toString('base64') },
      { name: 'photo.png', mediaType: 'image/png', kind: 'bogus', data: PNG },
    ]
    const res = await extract(post({ files, description: '测试' }))
    const body = (await res.json()) as { facts: unknown; quoteChecks: { path: string; status: string; page: number | null }[] }
    expect(res.status, JSON.stringify(body)).toBe(200)
    const facts = contractFactsSchema.parse(body.facts)
    expect(body.quoteChecks).toHaveLength(facts.otherClauses.length + 4)
    expect(body.quoteChecks.map((c) => c.path)).toEqual(['delivery', 'transfer', 'penalty', 'disputeResolution', ...facts.otherClauses.map((_, i) => `otherClauses.${i}`)])
    // The canned facts quote a different contract, so nothing matches the fixture; the statuses must still be real ones.
    for (const c of body.quoteChecks) expect(['verified', 'unverified', 'noText']).toContain(c.status)
  }, 15_000)
})
