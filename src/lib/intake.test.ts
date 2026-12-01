import { describe, expect, it } from 'vitest'
import { BUYER, CUTOFF_DATE, DESCRIPTION, DOCX_MIME, SELLER, SELLER_ADDRESS, housingFacts, housingProposal } from '../../test/fixtures/housingSale'
import { caseTypes } from '../data/caseTypes'
import { courts } from '../data/courts'
import { statutes } from '../data/statutes'
import { newDraft, newParty } from '../store'
import type { Draft, Party } from '../types'
import { verifyClaim } from './calc'
import { composeDocument, docToText } from './compose'
import { applyProposal, mergeParties, type IntakeInput } from './intake'
import { courtById } from './jurisdiction'
import type { ClaimKind, DraftProposal, ProposalClaim, ProposalParty } from './schema'

const FENGTAI_ID = courts.find((c) => c.name.zh === '北京市丰台区人民法院')?.id

/** The plaintiff (buyer) and defendant (seller) as the agent would type them: names only, defendant address blank. */
function typedParties(): Party[] {
  return [
    { ...newParty('plaintiff'), name: BUYER.name },
    { ...newParty('defendant'), name: SELLER.name },
  ]
}

function makeInput(over: Partial<IntakeInput> = {}): IntakeInput {
  return {
    files: [{ name: 'contract.docx', size: 12_345, mediaType: DOCX_MIME, kind: 'contract' }, { name: 'voucher.docx', size: 2_345, mediaType: DOCX_MIME, kind: 'payment' }],
    description: DESCRIPTION,
    cutoffDate: CUTOFF_DATE,
    parties: typedParties(),
    model: 'claude-opus-5-5',
    ...over,
  }
}

function fill(over: Partial<ProposalParty> = {}): ProposalParty {
  return { role: 'defendant', name: SELLER.name, gender: '', birthDate: '', idNumber: '', address: '', serviceAddress: '', phone: '', ...over }
}

function withClaimAmount(proposal: DraftProposal, kind: ClaimKind, amount: number | null): DraftProposal {
  return { ...proposal, claims: proposal.claims.map((c) => (c.kind === kind ? { ...c, amount } : c)) }
}

function claimOf(proposal: DraftProposal, kind: ClaimKind): ProposalClaim {
  const found = proposal.claims.find((c) => c.kind === kind)
  if (!found) throw new Error(`fixture has no ${kind} claim`)
  return found
}

describe('applyProposal (housing-sale proposal)', () => {
  it('maps the proposal onto a draft', () => {
    expect(FENGTAI_ID).toBeDefined()
    const proposal = housingProposal()
    const result = applyProposal(housingFacts(), proposal, makeInput())

    expect(result.caseTypeId).toBe('house-sale')
    expect(result.cause).toBe('房屋买卖合同纠纷')
    expect(result.title).toBe('赵云卿与钱淑芬房屋买卖合同纠纷案')
    expect(result.region).toEqual({ province: '110000', city: '110100', district: '110106' })
    expect(result.courtId).toBe(FENGTAI_ID)
    expect(result.claims).toHaveLength(4)
    expect(result.claims).toEqual(proposal.claims.map((c) => c.text))
    expect(result.amount).toBe(471_300)
    expect(result.status).toBe('draft')
    expect(result.step).toBe(1)
  })

  it('joins the facts paragraphs with blank lines', () => {
    const proposal = housingProposal()
    const result = applyProposal(housingFacts(), proposal, makeInput())
    expect(result.facts).toBe(proposal.factsParagraphs.join('\n\n'))
    expect(result.facts?.split('\n\n')).toHaveLength(3)
  })

  it('fills an empty source with 原告持有 for evidence that points at an uploaded file, and leaves the rest alone', () => {
    const proposal = housingProposal()
    proposal.evidence.push({ name: '周边租金证明', source: '', purpose: '证明占用费标准', fileIndex: null })
    proposal.evidence.push({ name: '幽灵文件', source: '', purpose: 'x', fileIndex: 9 })
    const { evidence = [] } = applyProposal(housingFacts(), proposal, makeInput())
    expect(evidence.map((e) => e.source)).toEqual(['原告持有', '原告持有', '不动产登记机构', '', ''])
  })

  it('gives timeline and evidence items unique ids and turns a null date into an empty string', () => {
    const { timeline = [], evidence = [] } = applyProposal(housingFacts(), housingProposal(), makeInput())
    expect(timeline).toHaveLength(3)
    expect(evidence).toHaveLength(3)
    const ids = [...timeline, ...evidence].map((e) => e.id)
    expect(ids.every((id) => typeof id === 'string' && id.length > 0)).toBe(true)
    expect(new Set(ids).size).toBe(ids.length)
    expect(timeline.map((e) => e.date)).toEqual(['2026-06-15', '2026-06-16', ''])
  })

  it('drops statute ids that are not in the catalogue and warns about them', () => {
    const result = applyProposal(housingFacts(), housingProposal(), makeInput())
    expect(result.statuteIds).toEqual(['mfd-509', 'mfd-577', 'mfd-585', 'mfd-601'])
    expect(result.intake?.warnings.some((w) => w.includes('bogus-1'))).toBe(true)
  })

  it('fills the blank defendant address from the proposal, flags it, and leaves the typed input untouched', () => {
    const input = makeInput()
    const result = applyProposal(housingFacts(), housingProposal(), input)
    const { parties = [] } = result
    expect(parties.find((p) => p.role === 'defendant')?.address).toBe(SELLER_ADDRESS)
    expect(parties.find((p) => p.role === 'plaintiff')?.address).toBe('')
    expect(result.intake?.warnings.some((w) => w.includes('住所地') && w.includes('被告') && w.includes(SELLER.name))).toBe(true)
    expect(input.parties.find((p) => p.role === 'defendant')?.address).toBe('')
  })

  it('records the intake: cutoff date, files, description, model, facts, proposal and warnings', () => {
    const facts = housingFacts()
    const proposal = housingProposal()
    const input = makeInput()
    const { intake } = applyProposal(facts, proposal, input)
    expect(intake?.cutoffDate).toBe(CUTOFF_DATE)
    expect(intake?.files).toEqual(input.files)
    expect(intake?.description).toBe(input.description)
    expect(intake?.model).toBe('claude-opus-5-5')
    expect(intake?.facts).toEqual(facts)
    expect(intake?.proposal).toEqual(proposal)
    expect(Number.isNaN(Date.parse(intake?.generatedAt ?? ''))).toBe(false)
  })

  it('keeps the model warnings first and adds no amount warning when the amounts are right', () => {
    const warnings = applyProposal(housingFacts(), housingProposal(), makeInput()).intake?.warnings ?? []
    expect(warnings[0]).toBe('x')
    expect(warnings.some((w) => w.includes('与计算结果不符') || w.includes('未给出金额'))).toBe(false)
  })

  it('warns, with the verifyClaim message, when the penalty amount is wrong', () => {
    const wrong = withClaimAmount(housingProposal(), 'penalty', 400_000)
    const { warning } = verifyClaim(claimOf(wrong, 'penalty'))
    expect(warning).toEqual(expect.any(String))

    const warnings = applyProposal(housingFacts(), wrong, makeInput()).intake?.warnings ?? []
    expect(warnings).toContain(warning)
  })

  it('warns when a computed claim has no amount', () => {
    const missing = withClaimAmount(housingProposal(), 'occupancy', null)
    const warnings = applyProposal(housingFacts(), missing, makeInput()).intake?.warnings ?? []
    expect(warnings.some((w) => w.includes('未给出金额'))).toBe(true)
  })

  it('falls back to principalAmount when no money claim carries an amount', () => {
    const proposal = withClaimAmount(withClaimAmount(housingProposal(), 'occupancy', null), 'penalty', null)
    expect(applyProposal(housingFacts(), { ...proposal, principalAmount: 123_456 }, makeInput()).amount).toBe(123_456)
  })

  it('builds the title from the parties when the proposal has none', () => {
    const result = applyProposal(housingFacts(), { ...housingProposal(), title: '  ' }, makeInput())
    expect(result.title).toBe('赵云卿与钱淑芬房屋买卖合同纠纷案')
  })

  it('clears an unknown case type and says so', () => {
    const result = applyProposal(housingFacts(), { ...housingProposal(), caseTypeId: 'no-such-type' }, makeInput())
    expect(result.caseTypeId).toBe('')
    expect(result.intake?.warnings.some((w) => w.includes('no-such-type'))).toBe(true)
  })

  it('falls back to the case type statutes when none of the proposed ids is known', () => {
    const houseSale = caseTypes.find((c) => c.id === 'house-sale')
    expect(houseSale).toBeDefined()
    const result = applyProposal(housingFacts(), { ...housingProposal(), statuteIds: ['bogus-1'] }, makeInput())
    expect(result.statuteIds).toEqual(houseSale?.statuteIds)
  })

  it('leaves the court to the user, with a warning, when the property region cannot be resolved', () => {
    const proposal = { ...housingProposal(), propertyRegion: { province: '火星市', city: '', district: '' } }
    const result = applyProposal(housingFacts(), proposal, makeInput())
    expect(result.region).toEqual({ province: '', city: '', district: '' })
    expect(result.courtId).toBe('')
    expect(result.intake?.warnings.some((w) => w.includes('管辖法院'))).toBe(true)
  })

  it('does not guess a court when only the province resolves, and says the district is missing', () => {
    const proposal = { ...housingProposal(), propertyRegion: { province: '北京市', city: '', district: '火星区' } }
    const result = applyProposal(housingFacts(), proposal, makeInput())
    expect(result.region).toEqual({ province: '110000', city: '110100', district: '' })
    expect(result.courtId).toBe('')
    expect(result.intake?.warnings.some((w) => w.includes('区县'))).toBe(true)
  })

  it('produces a draft that composes into a complete complaint', () => {
    const result = applyProposal(housingFacts(), housingProposal(), makeInput())
    const draft: Draft = { ...newDraft(), ...result }
    const mfd509 = statutes.find((s) => s.id === 'mfd-509')
    expect(mfd509).toBeDefined()

    const doc = composeDocument(
      draft,
      caseTypes.find((c) => c.id === draft.caseTypeId),
      courtById(draft.courtId),
      statutes.filter((s) => draft.statuteIds.includes(s.id)),
    )
    const text = docToText(doc)

    expect(text).toContain('案由：房屋买卖合同纠纷')
    expect(text).toContain('钱淑芬，＿，＿族，住北京市西城区某某胡同6号')
    expect(text).toContain('1. 判令被告向原告交付')
    expect(text).toContain('4. 判令被告承担本案的诉讼费用；')
    expect(text).toContain('甲方应于过户当日交付房屋，交付时需结清物业费')
    expect(text).toContain(`《${mfd509?.law.zh}》${mfd509?.article}`)
    expect(doc.courtName).toBe('北京市丰台区人民法院')
  })
})

describe('mergeParties', () => {
  it('creates a party when none of that role exists and the fill has a name', () => {
    const typed: Party[] = [{ ...newParty('plaintiff'), name: BUYER.name }]
    const warnings: string[] = []
    const merged = mergeParties(typed, [fill({ address: SELLER_ADDRESS, idNumber: SELLER.idNumber })], warnings)

    expect(merged).toHaveLength(2)
    const created = merged[1]
    expect(created.role).toBe('defendant')
    expect(created.kind).toBe('natural')
    expect(created.name).toBe(SELLER.name)
    expect(created.address).toBe(SELLER_ADDRESS)
    expect(created.idNumber).toBe(SELLER.idNumber)
    expect(created.id).toBeTruthy()
    expect(warnings).toHaveLength(1)
    expect(warnings[0]).toContain(`被告“${SELLER.name}”`)
    expect(typed).toHaveLength(1)
  })

  it('skips a nameless fill when no party of that role exists', () => {
    const typed: Party[] = [{ ...newParty('plaintiff'), name: BUYER.name }]
    const warnings: string[] = []
    const merged = mergeParties(typed, [fill({ name: '', address: SELLER_ADDRESS })], warnings)
    expect(merged).toHaveLength(1)
    expect(warnings).toEqual([])
  })

  it('never overwrites what the user typed', () => {
    const typed: Party[] = [{ ...newParty('defendant'), name: SELLER.name, address: '用户填写的地址', idNumber: '用户填写的证号' }]
    const warnings: string[] = []
    const [merged] = mergeParties(typed, [fill({ address: SELLER_ADDRESS, idNumber: SELLER.idNumber, phone: '13800000000' })], warnings)
    expect(merged.address).toBe('用户填写的地址')
    expect(merged.idNumber).toBe('用户填写的证号')
    expect(merged.phone).toBe('13800000000')
    expect(warnings).toHaveLength(1)
    expect(warnings[0]).toContain('电话')
    expect(warnings[0]).not.toContain('住所地')
  })

  it('does not warn when the fill adds nothing', () => {
    const typed: Party[] = [{ ...newParty('defendant'), name: SELLER.name }]
    const warnings: string[] = []
    mergeParties(typed, [fill()], warnings)
    expect(warnings).toEqual([])
  })

  it('matches a fill to the party with the same name before the blank or sole one', () => {
    const typed: Party[] = [
      { ...newParty('defendant'), name: '甲' },
      { ...newParty('defendant'), name: SELLER.name },
    ]
    const merged = mergeParties(typed, [fill({ address: SELLER_ADDRESS })], [])
    expect(merged[0].address).toBe('')
    expect(merged[1].address).toBe(SELLER_ADDRESS)
  })

  it('names a blank party from the fill', () => {
    const typed: Party[] = [newParty('plaintiff'), newParty('defendant')]
    const warnings: string[] = []
    const merged = mergeParties(typed, [fill({ address: SELLER_ADDRESS })], warnings)
    expect(merged[1].name).toBe(SELLER.name)
    expect(merged[1].address).toBe(SELLER_ADDRESS)
    expect(merged[0].name).toBe('')
    expect(warnings[0]).toMatch(/姓名.*住所地/)
  })

  it('merges into the only party of that role even when the names differ, keeping the typed name', () => {
    const typed: Party[] = [{ ...newParty('defendant'), name: '钱某某' }]
    const warnings: string[] = []
    const [merged] = mergeParties(typed, [fill({ address: SELLER_ADDRESS })], warnings)
    expect(merged.name).toBe('钱某某')
    expect(merged.address).toBe(SELLER_ADDRESS)
    expect(warnings[0]).toContain('钱某某')
  })

  it('works on copies: the typed parties are not mutated', () => {
    const typed = typedParties()
    const before = JSON.stringify(typed)
    mergeParties(typed, [fill({ address: SELLER_ADDRESS })], [])
    expect(JSON.stringify(typed)).toBe(before)
  })
})

describe('applyProposal: jurisdiction and cross-checks against the contract facts', () => {
  it('leaves the court empty and warns when the contract has an arbitration clause', () => {
    const facts = { ...housingFacts(), disputeResolution: { ...housingFacts().disputeResolution, arbitration: true } }
    const result = applyProposal(facts, housingProposal(), makeInput())
    expect(result.courtId).toBe('')
    expect(result.intake?.warnings.some((w) => w.includes('仲裁'))).toBe(true)
  })
  it('uses the agreed court when the contract names one that exists in the catalogue', () => {
    const facts = { ...housingFacts(), disputeResolution: { ...housingFacts().disputeResolution, arbitration: false, agreedCourt: '北京市朝阳区人民法院' } }
    const result = applyProposal(facts, housingProposal(), makeInput())
    expect(courtById(result.courtId ?? '')?.name.zh).toBe('北京市朝阳区人民法院')
    expect(result.region?.district).toBe('110105')
  })
  it('falls back to the property location for a generic agreed-court phrase and cites article 24', () => {
    const facts = { ...housingFacts(), disputeResolution: { ...housingFacts().disputeResolution, arbitration: false, agreedCourt: '房屋所在地人民法院' } }
    const result = applyProposal(facts, housingProposal(), makeInput())
    expect(result.courtId).toBe(FENGTAI_ID)
    expect(result.intake?.warnings.some((w) => w.includes('第二十四条'))).toBe(true)
    expect(result.intake?.warnings.some((w) => w.includes('未找到该法院'))).toBe(false)
  })
  it('warns when the penalty base or rate differs from the extracted contract', () => {
    const facts = { ...housingFacts(), price: { ...housingFacts().price, total: 2_600_000 } }
    const result = applyProposal(facts, housingProposal(), makeInput())
    expect(result.intake?.warnings.some((w) => w.includes('计算基数') && w.includes('2,600,000'))).toBe(true)
  })
  it('warns when a claim text no longer states the computed amount', () => {
    const proposal = housingProposal()
    const claims = proposal.claims.map((c) => (c.kind === 'penalty' ? { ...c, text: '判令被告向原告支付违约金；' } : c))
    const result = applyProposal(housingFacts(), { ...proposal, claims }, makeInput())
    expect(result.intake?.warnings.some((w) => w.includes('未写明计算金额'))).toBe(true)
  })
  it('derives sex and birth date from an ID number and flags a contradiction', () => {
    const parties = typedParties().map((p) => (p.role === 'plaintiff' ? { ...p, idNumber: '110101197404280068', gender: '男' as const } : { ...p, idNumber: '11010119900101123X' }))
    const result = applyProposal(housingFacts(), { ...housingProposal(), partyFills: [] }, makeInput({ parties }))
    const plaintiff = result.parties?.find((p) => p.role === 'plaintiff')
    const defendant = result.parties?.find((p) => p.role === 'defendant')
    expect(plaintiff?.birthDate).toBe('1974-04-28')
    expect(defendant?.gender).toBe('男')
    expect(defendant?.birthDate).toBe('1990-01-01')
    expect(result.intake?.warnings.some((w) => w.includes('身份证号码显示为女'))).toBe(true)
  })
})
