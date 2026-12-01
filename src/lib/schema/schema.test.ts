import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { housingFacts, housingProposal } from '../../../test/fixtures/housingSale'
import { contractFactsSchema, draftProposalSchema, type ContractFacts, type DraftProposal } from './index'

type Bag = Record<string, unknown>

/** Deep copy of `value` with the node at the dotted `path` (array indexes included) removed. */
function without(value: object, path: string): unknown {
  const copy = structuredClone(value)
  const keys = path.split('.')
  const last = keys.pop() as string
  const holder = keys.reduce<Bag>((node, key) => node[key] as Bag, copy as Bag)
  delete holder[last]
  return copy
}

/** Deep copy of `value` with the node at the dotted `path` replaced. */
function withValue(value: object, path: string, replacement: unknown): unknown {
  const copy = structuredClone(value)
  const keys = path.split('.')
  const last = keys.pop() as string
  const holder = keys.reduce<Bag>((node, key) => node[key] as Bag, copy as Bag)
  holder[last] = replacement
  return copy
}

/** Dotted path of every validation issue, in the order zod reports them. */
function issuePaths(result: z.ZodSafeParseResult<unknown>): string[] {
  return result.success ? [] : result.error.issues.map((i) => i.path.join('.'))
}

describe('contractFactsSchema', () => {
  it('accepts the housing-sale fixture unchanged', () => {
    const facts: ContractFacts = housingFacts()
    const result = contractFactsSchema.safeParse(facts)
    expect(result.success).toBe(true)
    expect(result.data).toEqual(facts)
  })

  it('accepts a contract where no clause could be found (nullable fields set to null)', () => {
    const sparse = {
      ...housingFacts(),
      delivery: { clause: null, rule: '', deadline: '' },
      transfer: { clause: null, rule: '', completedOn: '' },
      penalty: { clause: null, rate: null, fixedAmount: null, trigger: '' },
      disputeResolution: { clause: null, agreedCourt: '', arbitration: false },
      otherClauses: [],
    }
    expect(contractFactsSchema.safeParse(sparse).success).toBe(true)
  })

  it('rejects an empty object and reports every top-level field as missing', () => {
    const result = contractFactsSchema.safeParse({})
    expect(result.success).toBe(false)
    expect(result.error).toBeInstanceOf(z.ZodError)
    expect(new Set(issuePaths(result))).toEqual(new Set(Object.keys(contractFactsSchema.shape)))
  })

  it('rejects a missing required section', () => {
    expect(issuePaths(contractFactsSchema.safeParse(without(housingFacts(), 'penalty')))).toEqual(['penalty'])
  })

  it('treats nullable as required: the model has to send an explicit null', () => {
    expect(issuePaths(contractFactsSchema.safeParse(without(housingFacts(), 'penalty.rate')))).toEqual(['penalty.rate'])
    expect(issuePaths(contractFactsSchema.safeParse(without(housingFacts(), 'signedOn')))).toEqual(['signedOn'])
  })

  it('rejects a clause quote that lacks its fileIndex or has a fractional page', () => {
    expect(issuePaths(contractFactsSchema.safeParse(without(housingFacts(), 'delivery.clause.fileIndex')))).toEqual(['delivery.clause.fileIndex'])
    expect(issuePaths(contractFactsSchema.safeParse(withValue(housingFacts(), 'penalty.clause.page', 1.5)))).toEqual(['penalty.clause.page'])
  })

  it('rejects wrong types and unknown enum values', () => {
    expect(issuePaths(contractFactsSchema.safeParse(withValue(housingFacts(), 'price.total', '2750000')))).toEqual(['price.total'])
    expect(issuePaths(contractFactsSchema.safeParse(withValue(housingFacts(), 'parties.0.role', 'landlord')))).toEqual(['parties.0.role'])
  })
})

describe('draftProposalSchema', () => {
  it('accepts the housing-sale fixture unchanged', () => {
    const proposal: DraftProposal = housingProposal()
    const result = draftProposalSchema.safeParse(proposal)
    expect(result.success).toBe(true)
    expect(result.data).toEqual(proposal)
  })

  it('rejects an empty object and reports every top-level field as missing', () => {
    const result = draftProposalSchema.safeParse({})
    expect(result.success).toBe(false)
    expect(new Set(issuePaths(result))).toEqual(new Set(Object.keys(draftProposalSchema.shape)))
  })

  it('rejects a claim without its computation', () => {
    expect(issuePaths(draftProposalSchema.safeParse(without(housingProposal(), 'claims.1.computation')))).toEqual(['claims.1.computation'])
  })

  it('treats nullable as required: a claim has to send its amount explicitly', () => {
    expect(issuePaths(draftProposalSchema.safeParse(without(housingProposal(), 'claims.0.amount')))).toEqual(['claims.0.amount'])
  })

  it('rejects an unknown claim kind, computation kind and party role', () => {
    let bad: unknown = withValue(housingProposal(), 'claims.0.kind', 'refund')
    bad = withValue(bad as object, 'claims.1.computation.kind', 'compound')
    bad = withValue(bad as object, 'partyFills.0.role', 'third')
    expect(new Set(issuePaths(draftProposalSchema.safeParse(bad)))).toEqual(
      new Set(['claims.0.kind', 'claims.1.computation.kind', 'partyFills.0.role']),
    )
  })

  it('rejects a numeric field sent as a string', () => {
    expect(issuePaths(draftProposalSchema.safeParse(withValue(housingProposal(), 'principalAmount', '471300')))).toEqual(['principalAmount'])
  })
})

describe('JSON Schema for structured output', () => {
  it.each([
    ['contractFactsSchema', contractFactsSchema],
    ['draftProposalSchema', draftProposalSchema],
  ])('%s converts, forbids extra keys and requires every top-level field', (_name, schema) => {
    const json = z.toJSONSchema(schema, { reused: 'ref' }) as { type?: string; additionalProperties?: unknown; properties?: Bag; required?: string[] }
    expect(json.type).toBe('object')
    expect(json.additionalProperties).toBe(false)
    expect(new Set(json.required)).toEqual(new Set(Object.keys(schema.shape)))
    expect(new Set(Object.keys(json.properties ?? {}))).toEqual(new Set(Object.keys(schema.shape)))
  })
})
