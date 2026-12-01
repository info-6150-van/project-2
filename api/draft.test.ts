import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { POST as draft } from './draft'
import { draftProposalSchema } from '../src/lib/schema'
import { partialStringArray, readNdjson, type DraftStreamEvent } from '../src/lib/stream'
import { BUYER, CUTOFF_DATE, DESCRIPTION, SELLER, housingFacts } from '../test/fixtures/housingSale'

const post = (body: unknown, headers: Record<string, string> = {}) =>
  new Request('http://localhost/api/draft', { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) })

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

describe('POST /api/draft (mock model)', () => {
  it('answers validation errors as a plain JSON status before any streaming', async () => {
    const res = await draft(post({ facts: {}, parties: [] }))
    expect(res.status).toBe(400)
    expect(res.headers.get('content-type')).toContain('application/json')
  })

  it('answers a wrong access code with 401', async () => {
    process.env.DRAFT_ACCESS_CODE = 'secret'
    const res = await draft(post({}, { 'x-access-code': 'nope' }))
    expect(res.status).toBe(401)
  })

  it('streams delta events whose text is the JSON of the final proposal, then a done event', async () => {
    const parties = [{ id: 'p1', role: 'plaintiff', kind: 'natural', name: BUYER.name }, { id: 'd1', role: 'defendant', kind: 'natural', name: SELLER.name }]
    const res = await draft(post({ facts: housingFacts(), parties, description: DESCRIPTION, cutoffDate: CUTOFF_DATE }))
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toContain('application/x-ndjson')
    const events: DraftStreamEvent[] = []
    for await (const e of readNdjson<DraftStreamEvent>(res.body!)) events.push(e)
    const deltas = events.filter((e) => e.type === 'delta')
    const done = events.at(-1)
    expect(deltas.length).toBeGreaterThan(1)
    expect(done?.type).toBe('done')
    if (done?.type !== 'done') return
    const text = deltas.map((d) => (d.type === 'delta' ? d.text : '')).join('')
    expect(JSON.parse(text)).toEqual(done.proposal)
    expect(draftProposalSchema.parse(done.proposal).factsParagraphs).toEqual(partialStringArray(text, 'factsParagraphs').items)
    expect(done.usage.model).toBe('mock')
  }, 20_000)
})
