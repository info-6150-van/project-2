/**
 * Golden live test: fictional housing-sale contract plus a transfer slip (both DOCX) -> POST /api/extract -> POST /api/draft -> applyProposal.
 *
 * This calls the real model twice (roughly US$0.35-0.55 per run), so it is skipped unless ANTHROPIC_API_KEY is set:
 *
 *   RUN_LIVE=1 ANTHROPIC_API_KEY=sk-ant-... pnpm exec vitest run test/golden.live.test.ts   (or: pnpm test:live)
 *
 * The contract, people, property and ID numbers are all made up (see test/fixtures/housingSale.ts).
 * The acceptance checklist is section 1 of docs/contract-to-complaint-plan.md.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { POST as draft } from '../api/draft'
import { POST as extract } from '../api/extract'
import type { Usage } from '../api/_lib/anthropic'
import { courts } from '../src/data/courts'
import { applyProposal, type IntakeInput } from '../src/lib/intake'
import { contractFactsSchema, draftProposalSchema, type ContractFacts } from '../src/lib/schema'
import { partialStringArray, readNdjson, type DraftStreamEvent } from '../src/lib/stream'
import { newParty } from '../src/store'
import type { Party } from '../src/types'
import { buildContractDocx, buildVoucherDocx } from './fixtures/contractDocx'
import { BUYER, CUTOFF_DATE, DESCRIPTION, DOCX_MIME, OCCUPANCY_AMOUNT, PENALTY_AMOUNT, PENALTY_RATE, SELLER, TOTAL_PRICE, VOUCHER_DATE } from './fixtures/housingSale'

const TIMEOUT = 300_000
const FENGTAI_ID = courts.find((c) => c.name.zh === '北京市丰台区人民法院')?.id

const post = (path: string, body: unknown) =>
  new Request(`http://localhost${path}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })

describe.skipIf(process.env.RUN_LIVE !== '1' || !process.env.ANTHROPIC_API_KEY)('golden: contract DOCX to complaint draft (live model calls)', () => {
  const parties: Party[] = [
    { ...newParty('plaintiff'), name: BUYER.name },
    { ...newParty('defendant'), name: SELLER.name },
  ]
  let envBefore: NodeJS.ProcessEnv
  let contract: Buffer
  let voucher: Buffer
  let facts: ContractFacts | undefined

  beforeAll(async () => {
    envBefore = { ...process.env }
    delete process.env.DRAFT_ACCESS_CODE // the handlers must not ask for an access code
    delete process.env.DERUN_MOCK_MODEL // a mocked model would defeat the point of this test
    contract = await buildContractDocx()
    voucher = await buildVoucherDocx()
  })

  afterAll(() => {
    for (const key of Object.keys(process.env)) if (!(key in envBefore)) delete process.env[key]
    Object.assign(process.env, envBefore)
  })

  it('extract: reads the contract into structured facts', { timeout: TIMEOUT }, async () => {
    const res = await extract(post('/api/extract', {
      files: [
        { name: 'contract.docx', mediaType: DOCX_MIME, kind: 'contract', data: contract.toString('base64') },
        { name: 'voucher.docx', mediaType: DOCX_MIME, kind: 'payment', data: voucher.toString('base64') },
      ],
      description: DESCRIPTION,
    }))
    const payload = (await res.json()) as { facts?: unknown; usage?: Usage }
    expect(res.status, JSON.stringify(payload)).toBe(200)
    console.log('[golden] extract usage:', JSON.stringify(payload.usage))

    facts = contractFactsSchema.parse(payload.facts)
    expect(facts.price.total).toBe(TOTAL_PRICE)
    expect(facts.penalty.rate).toBe(PENALTY_RATE)
    expect(facts.delivery.clause?.quote).toContain('甲方应于过户当日交付房屋')
    // Multi-document intake: the transfer slip is read as a payment voucher and fills the paid amount.
    const slip = facts.documents.find((d) => d.fileIndex === 1)
    expect(slip?.kind).toBe('payment')
    expect(slip?.amount).toBe(TOTAL_PRICE)
    expect(slip?.date).toBe(VOUCHER_DATE)
    expect(facts.price.paidAmount).toBe(TOTAL_PRICE)
  })

  it('draft: proposes the four claims with verified amounts and applyProposal maps them onto a draft', { timeout: TIMEOUT }, async () => {
    if (!facts) throw new Error('the extract test did not produce facts')
    expect(FENGTAI_ID).toBeDefined()

    const res = await draft(post('/api/draft', { facts, parties, description: DESCRIPTION, cutoffDate: CUTOFF_DATE }))
    expect(res.status, await (res.ok ? Promise.resolve('') : res.text())).toBe(200)
    let text = ''
    let payload: { proposal?: unknown; usage?: Usage } = {}
    for await (const event of readNdjson<DraftStreamEvent>(res.body!)) {
      if (event.type === 'delta') text += event.text
      else if (event.type === 'error') throw new Error(`${event.status} ${event.error} ${event.detail ?? ''}`)
      else payload = { proposal: event.proposal, usage: event.usage }
    }
    console.log('[golden] draft usage:', JSON.stringify(payload.usage))
    expect(payload.proposal, 'the stream ended without a done event').toBeDefined()
    expect(partialStringArray(text, 'factsParagraphs').complete).toBe(true)

    const proposal = draftProposalSchema.parse(payload.proposal)
    const input: IntakeInput = {
      files: [{ name: 'contract.docx', size: contract.length, mediaType: DOCX_MIME, kind: 'contract' }, { name: 'voucher.docx', size: voucher.length, mediaType: DOCX_MIME, kind: 'payment' }],
      description: DESCRIPTION,
      cutoffDate: CUTOFF_DATE,
      parties,
      model: payload.usage?.model ?? '',
    }
    const result = applyProposal(facts, proposal, input)
    console.log('[golden] warnings:', JSON.stringify(result.intake?.warnings, null, 2))

    expect(result.caseTypeId).toBe('house-sale')
    expect(result.courtId).toBe(FENGTAI_ID)

    expect(proposal.claims.length).toBeGreaterThanOrEqual(4)
    expect(proposal.claims.map((c) => c.kind)).toEqual(expect.arrayContaining(['deliver', 'occupancy', 'penalty', 'costs']))
    expect(proposal.claims.find((c) => c.kind === 'penalty')?.amount).toBe(PENALTY_AMOUNT)
    expect(proposal.claims.find((c) => c.kind === 'occupancy')?.amount).toBe(OCCUPANCY_AMOUNT)

    expect(result.facts).toContain('甲方应于过户当日交付房屋')
    // The uploaded files head the evidence list with their sources filled.
    expect(proposal.evidence.filter((e) => e.fileIndex === 0 || e.fileIndex === 1)).toHaveLength(2)
    expect(result.evidence?.every((e) => e.source.trim())).toBe(true)
    expect(result.statuteIds?.length ?? 0).toBeGreaterThan(0)
  })
})
