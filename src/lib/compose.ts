import type { Draft, Party, Court, CaseType, Statute, Lang } from '../types'
import { amountToUpper, fmtDateCn, fmtMoney } from './calc'

export interface ComposedDoc {
  title: string
  cause: string
  parties: { label: string; text: string }[]
  claims: string[]
  facts: string[]
  evidence: string[]
  statutes: string[]
  courtName: string
  signer: string
  date: string
  attachments: string[]
}

export function partyLine(p: Party): string {
  if (p.kind === 'legal') {
    const parts = [p.name || '＿＿＿＿', p.address ? `住所地${p.address}` : '住所地＿＿＿＿']
    if (p.creditCode) parts.push(`统一社会信用代码${p.creditCode}`)
    if (p.serviceAddress) parts.push(`送达地址${p.serviceAddress}`)
    let s = parts.join('，') + '。'
    if (p.legalRep) s += `法定代表人：${p.legalRep}${p.position ? '，职务：' + p.position : ''}。`
    if (p.phone) s += `联系电话：${p.phone}。`
    return s
  }
  const parts = [p.name || '＿＿＿', p.gender || '＿']
  if (p.birthDate) parts.push(`${fmtDateCn(p.birthDate)}出生`)
  parts.push(p.ethnicity || '＿族')
  parts.push(p.address ? `住${p.address}` : '住＿＿＿＿')
  if (p.serviceAddress) parts.push(`送达地址${p.serviceAddress}`)
  if (p.idNumber) parts.push(`公民身份号码${p.idNumber}`)
  if (p.phone) parts.push(`联系电话${p.phone}`)
  return parts.join('，') + '。'
}

export function roleLabel(role: Party['role'], idx: number, total: number, lang: Lang = 'zh'): string {
  const zh = { plaintiff: '原告', defendant: '被告', third: '第三人' }[role]
  const en = { plaintiff: 'Plaintiff', defendant: 'Defendant', third: 'Third party' }[role]
  const base = lang === 'zh' ? zh : en
  return total > 1 ? `${base}${lang === 'zh' ? ['一', '二', '三', '四', '五', '六'][idx] ?? idx + 1 : ' ' + (idx + 1)}` : base
}

export function fillPlaceholders(text: string, draft: Draft, court?: Court): string {
  const plaintiffs = draft.parties.filter((p) => p.role === 'plaintiff').map((p) => p.name).filter(Boolean)
  const defendants = draft.parties.filter((p) => p.role === 'defendant').map((p) => p.name).filter(Boolean)
  const map: Record<string, string> = {
    plaintiff: plaintiffs.length ? plaintiffs.join('、') : '原告',
    defendant: defendants.length ? defendants.join('、') : '被告',
    amount: draft.amount ? fmtMoney(draft.amount) : '＿＿＿',
    amountUpper: draft.amount ? amountToUpper(draft.amount) : '＿＿＿',
    date: draft.timeline[0]?.date ? fmtDateCn(draft.timeline[0].date) : '＿＿年＿月＿日',
    court: court?.name.zh ?? '＿＿＿＿人民法院',
  }
  return text.replace(/\{(plaintiff|defendant|amount|amountUpper|date|court)\}/g, (_, k: string) => map[k] ?? '')
}

export function timelineNarrative(draft: Draft): string {
  const events = [...draft.timeline].filter((e) => e.title || e.detail).sort((a, b) => (a.date > b.date ? 1 : -1))
  if (!events.length) return '（请在“案件过程”中录入关键事件，AI 将据此生成事实经过。）'
  return events.map((e) => `${e.date ? fmtDateCn(e.date) + '，' : ''}${e.title}${e.detail ? '，' + e.detail.replace(/[。．]$/, '') : ''}。`).join('')
}

export function generateFacts(draft: Draft, caseType?: CaseType, court?: Court): string {
  const template = caseType?.factsTemplate.zh ?? '{timeline}\n\n原告认为，被告的行为已构成违约，依法应当承担相应的民事责任。为维护原告的合法权益，现依据《中华人民共和国民事诉讼法》第一百二十二条之规定，向贵院提起诉讼，请求依法裁判。'
  return fillPlaceholders(template.replace('{timeline}', timelineNarrative(draft)), draft, court)
}

export function composeDocument(draft: Draft, caseType: CaseType | undefined, court: Court | undefined, statutes: Statute[]): ComposedDoc {
  const groups: Party['role'][] = ['plaintiff', 'defendant', 'third']
  const parties = groups.flatMap((role) => {
    const list = draft.parties.filter((p) => p.role === role)
    return list.map((p, i) => ({ label: roleLabel(role, i, list.length), text: partyLine(p) }))
  })
  const claims = (draft.claims.length ? draft.claims : (caseType?.defaultClaims.map((c) => c.zh) ?? [])).map((c) => fillPlaceholders(c, draft, court))
  const facts = (draft.facts || generateFacts(draft, caseType, court)).split(/\n{2,}/).map((s) => s.trim()).filter(Boolean)
  const evidence = draft.evidence.filter((e) => e.name).map((e) => `${e.name}${e.source ? '（来源：' + e.source + '）' : ''}${e.purpose ? '，证明' + e.purpose.replace(/^证明/, '') : ''}`)
  const statuteLines = statutes.map((s) => `《${s.law.zh}》${s.article}`)
  const plaintiffs = draft.parties.filter((p) => p.role === 'plaintiff')
  const defendants = draft.parties.filter((p) => p.role === 'defendant').length
  return {
    title: '民事起诉状',
    cause: draft.cause || caseType?.cause.zh || '',
    parties, claims, facts, evidence, statutes: statuteLines,
    courtName: court?.name.zh ?? '＿＿＿＿人民法院',
    signer: plaintiffs.map((p) => p.name).filter(Boolean).join('、') || '＿＿＿',
    date: fmtDateCn(new Date().toISOString()),
    attachments: [`本起诉状副本${Math.max(defendants, 1)}份`, '证据材料及证据清单', '当事人身份证明材料'],
  }
}

export function docToText(doc: ComposedDoc): string {
  const lines: string[] = [doc.title, '']
  doc.parties.forEach((p) => lines.push(`${p.label}：${p.text}`))
  if (doc.cause) lines.push('', `案由：${doc.cause}`)
  lines.push('', '诉讼请求：')
  doc.claims.forEach((c, i) => lines.push(`${i + 1}. ${c}`))
  lines.push('', '事实与理由：')
  doc.facts.forEach((f) => lines.push(f))
  if (doc.evidence.length) { lines.push('', '证据和证据来源：'); doc.evidence.forEach((e, i) => lines.push(`${i + 1}. ${e}`)) }
  if (doc.statutes.length) { lines.push('', '法律依据：'); doc.statutes.forEach((s) => lines.push(s)) }
  lines.push('', '此致', doc.courtName, '', `起诉人（签名）：${doc.signer}`, `${doc.date}`, '', '附：' + doc.attachments.join('；') + '。')
  return lines.join('\n')
}

export function draftProgress(d: Draft): number {
  const checks = [!!d.caseTypeId, d.parties.some((p) => p.role === 'plaintiff' && p.name), d.parties.some((p) => p.role === 'defendant' && p.name), !!d.courtId, d.claims.length > 0, d.timeline.length > 1, !!d.facts, d.evidence.length > 0]
  return Math.round((checks.filter(Boolean).length / checks.length) * 100)
}
export function autoTitle(d: Draft, caseType?: CaseType): string {
  const p = d.parties.find((x) => x.role === 'plaintiff')?.name
  const df = d.parties.find((x) => x.role === 'defendant')?.name
  if (p && df) return `${p}与${df}${caseType?.cause.zh ?? '纠纷'}案`
  return caseType?.cause.zh ? `${caseType.cause.zh}（未命名）` : '未命名案件'
}
