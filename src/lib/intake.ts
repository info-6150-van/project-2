import { caseTypes } from '../data/caseTypes'
import { courts } from '../data/courts'
import { statutes } from '../data/statutes'
import { newParty, uid } from '../store'
import { claimTextHasAmount, fmtMoney, idInfo, verifyClaim } from './calc'
import { recommendCourt, resolveRegionByNames } from './jurisdiction'
import { clauseLabel, type QuoteCheck } from './quotes'
import type { ContractFacts, DraftProposal, ProposalParty } from './schema'
import type { Draft, IntakeFile, Party } from '../types'

export interface IntakeInput { files: IntakeFile[]; description: string; cutoffDate: string; parties: Party[]; model: string; quoteChecks?: QuoteCheck[] }

const MONEY_KINDS = new Set(['money', 'penalty', 'occupancy', 'interest'])
const ROLE_LABEL = { plaintiff: '原告', defendant: '被告', third: '第三人' } as const

function fillParty(target: Party, fill: ProposalParty): string[] {
  const filled: string[] = []
  if (fill.name && !target.name) { target.name = fill.name; filled.push('姓名') }
  if (fill.gender && !target.gender) { target.gender = fill.gender; filled.push('性别') }
  if (fill.birthDate && !target.birthDate) { target.birthDate = fill.birthDate; filled.push('出生日期') }
  if (fill.idNumber && !target.idNumber) { target.idNumber = fill.idNumber; filled.push('身份证号码') }
  if (fill.address && !target.address) { target.address = fill.address; filled.push('住所地') }
  if (fill.serviceAddress && !target.serviceAddress) { target.serviceAddress = fill.serviceAddress; filled.push('送达地址') }
  if (fill.phone && !target.phone) { target.phone = fill.phone; filled.push('电话') }
  return filled
}

const stripCourt = (name: string) => name.replace(/人民法院$|法院$/, '')
/** Matches an agreed court by name against the catalogue; generic phrases such as 房屋所在地人民法院 match nothing. */
export function findCourtByName(name: string) {
  const n = stripCourt(name.trim())
  if (n.length < 4) return undefined
  return courts.find((c) => c.name.zh === name.trim()) ?? courts.find((c) => stripCourt(c.name.zh) === n) ?? courts.find((c) => n.includes(stripCourt(c.name.zh)))
}

export function mergeParties(typed: Party[], fills: ProposalParty[], warnings: string[]): Party[] {
  const out = typed.map((p) => ({ ...p }))
  for (const fill of fills) {
    const sameRole = out.filter((p) => p.role === fill.role)
    let target = sameRole.find((p) => p.name === fill.name) ?? sameRole.find((p) => !p.name) ?? (sameRole.length === 1 ? sameRole[0] : undefined)
    if (!target) {
      if (!fill.name) continue
      target = newParty(fill.role)
      out.push(target)
    }
    const filled = fillParty(target, fill)
    if (filled.length) warnings.push(`${ROLE_LABEL[target.role]}“${target.name}”的${filled.join('、')}取自合同或当事人陈述，请核对。`)
  }
  return out
}

export function applyProposal(facts: ContractFacts, proposal: DraftProposal, input: IntakeInput): Partial<Draft> {
  const warnings = [...proposal.warnings]
  const caseType = caseTypes.find((c) => c.id === proposal.caseTypeId)
  if (!caseType) warnings.push(`案由类型“${proposal.caseTypeId}”不在系统列表中，请在第一步手动选择案由。`)

  const parties = mergeParties(input.parties, proposal.partyFills, warnings)
  for (const p of parties) {
    if (p.kind !== 'natural') continue
    const info = idInfo(p.idNumber)
    if (info.gender && !p.gender) p.gender = info.gender
    if (info.birthDate && !p.birthDate) p.birthDate = info.birthDate
    if (info.gender && p.gender && info.gender !== p.gender) warnings.push(`${ROLE_LABEL[p.role]}“${p.name}”填写的性别为${p.gender}，但身份证号码显示为${info.gender}，请核对。`)
    if (info.birthDate && p.birthDate && info.birthDate !== p.birthDate) warnings.push(`${ROLE_LABEL[p.role]}“${p.name}”填写的出生日期与身份证号码不符，请核对。`)
  }

  const checks = input.quoteChecks ?? []
  const unverified = checks.filter((c) => c.status === 'unverified' || c.status === 'noText').map((c) => clauseLabel(c.path, facts))
  if (unverified.length) warnings.push(`以下条款引用未能与合同文件的文字自动核对，请对照合同原件逐字核对：${unverified.join('、')}。`)
  const edited = checks.filter((c) => c.status === 'edited').map((c) => clauseLabel(c.path, facts))
  if (edited.length) warnings.push(`以下条款引用经手动修改，请确认与合同原件一致：${edited.join('、')}。`)

  const claims = proposal.claims.map((c) => c.text.trim()).filter(Boolean)
  for (const claim of proposal.claims) {
    const { warning } = verifyClaim(claim)
    if (warning) warnings.push(warning)
    const c = claim.computation
    if (c.kind === 'rate') {
      if (facts.price.total != null && c.base != null && Math.abs(c.base - facts.price.total) > 1) warnings.push(`违约金计算基数 ${fmtMoney(c.base)} 元与合同总价款 ${fmtMoney(facts.price.total)} 元不一致，请核对。`)
      if (facts.penalty.rate != null && c.rate != null && Math.abs(c.rate - facts.penalty.rate) > 1e-9) warnings.push(`违约金比例 ${Math.round(c.rate * 10000) / 100}% 与合同约定的 ${Math.round(facts.penalty.rate * 10000) / 100}% 不一致，请核对。`)
      if (facts.penalty.rate == null && facts.penalty.fixedAmount == null) warnings.push('合同中未提取到违约金约定，违约金请求的依据需人工确认。')
    }
    if (c.kind === 'monthly' && c.to && c.to !== input.cutoffDate) warnings.push(`按月计算的请求暂计至 ${c.to}，与设定的 ${input.cutoffDate} 不一致，请核对。`)
    if (claim.amount != null && !claimTextHasAmount(claim.text, claim.amount)) warnings.push(`诉讼请求“${claim.text.slice(0, 20)}…”的文字未写明计算金额 ${fmtMoney(claim.amount)} 元，请核对。`)
  }
  const moneyTotal = proposal.claims.filter((c) => MONEY_KINDS.has(c.kind) && c.amount != null).reduce((sum, c) => sum + (c.amount ?? 0), 0)
  const amount = moneyTotal || proposal.principalAmount || 0

  let region = resolveRegionByNames(proposal.propertyRegion)
  let courtId = ''
  const agreed = facts.disputeResolution.agreedCourt.trim()
  if (facts.disputeResolution.arbitration) {
    warnings.push('合同约定了仲裁条款。有效的仲裁协议排除法院管辖，起诉将不予受理；请先核实仲裁条款是否有效、是否已被双方放弃。')
  } else {
    const agreedCourt = agreed ? findCourtByName(agreed) : undefined
    if (agreedCourt) {
      courtId = agreedCourt.id
      region = { province: agreedCourt.province, city: agreedCourt.city, district: agreedCourt.district ?? '' }
      warnings.push(`已按合同约定选择管辖法院：${agreedCourt.name.zh}。`)
    } else {
      if (agreed && !/所在地|住所地|履行地|签订地/.test(agreed)) warnings.push(`合同约定由“${agreed}”管辖，系统法院库中未找到该法院，请在“管辖法院”步骤手动选择。`)
      const rec = region.province && region.district ? recommendCourt(region.province, region.city, region.district, amount) : null
      courtId = rec?.court?.id ?? ''
      if (!courtId) warnings.push(region.province ? '已识别不动产所在省市，但未能确定区县，请在“管辖法院”步骤手动选择法院。' : '未能根据不动产所在地确定管辖法院，请在“管辖法院”步骤手动选择。')
      else warnings.push('管辖法院按房屋所在地（交付义务履行地）推荐，依据民事诉讼法第二十四条；如被告住所地法院更有利，可在“管辖法院”步骤更改。')
    }
  }

  const known = new Set(statutes.map((s) => s.id))
  const statuteIds = proposal.statuteIds.filter((id) => known.has(id))
  const unknown = proposal.statuteIds.filter((id) => !known.has(id))
  if (unknown.length) warnings.push(`以下法条不在系统法条库中，已忽略：${unknown.join('、')}。`)
  if (!statuteIds.length && caseType) statuteIds.push(...caseType.statuteIds)

  const plaintiff = parties.find((p) => p.role === 'plaintiff')?.name
  const defendant = parties.find((p) => p.role === 'defendant')?.name
  const title = proposal.title.trim() || (plaintiff && defendant ? `${plaintiff}与${defendant}${proposal.cause}案` : '')

  return {
    title,
    caseTypeId: caseType?.id ?? '',
    cause: proposal.cause,
    parties,
    region,
    courtId,
    claims,
    amount,
    facts: proposal.factsParagraphs.map((p) => p.trim()).filter(Boolean).join('\n\n'),
    timeline: proposal.timeline.map((e) => ({ id: uid(), date: e.date ?? '', title: e.title, detail: e.detail })),
    evidence: proposal.evidence.map((e) => {
      const uploaded = e.fileIndex != null && e.fileIndex >= 0 && e.fileIndex < input.files.length
      return { id: uid(), name: e.name, source: e.source.trim() || (uploaded ? '原告持有' : ''), purpose: e.purpose }
    }),
    statuteIds,
    status: 'draft',
    step: 1,
    intake: { files: input.files, description: input.description, cutoffDate: input.cutoffDate, facts, proposal, quoteChecks: input.quoteChecks, warnings, model: input.model, generatedAt: new Date().toISOString() },
  }
}
