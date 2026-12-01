import type { ProposalClaim } from './schema'

/* ---------- 诉讼费用交纳办法 ---------- */
export interface FeeBracket { from: number; to: number; rate: number; fee: number }
const brackets: [number, number, number][] = [
  [0, 10_000, 0], [10_000, 100_000, 0.025], [100_000, 200_000, 0.02], [200_000, 500_000, 0.015], [500_000, 1_000_000, 0.01],
  [1_000_000, 2_000_000, 0.009], [2_000_000, 5_000_000, 0.008], [5_000_000, 10_000_000, 0.007], [10_000_000, 20_000_000, 0.006], [20_000_000, Infinity, 0.005],
]
export function acceptanceFee(amount: number, simplified = false): { total: number; breakdown: FeeBracket[] } {
  if (!amount || amount <= 0) return { total: simplified ? 25 : 50, breakdown: [{ from: 0, to: 10_000, rate: 0, fee: 50 }] }
  const breakdown: FeeBracket[] = []
  let total = 0
  for (const [from, to, rate] of brackets) {
    if (amount <= from) break
    const portion = Math.min(amount, to) - from
    const fee = from === 0 ? 50 : Math.round(portion * rate)
    breakdown.push({ from, to: Math.min(amount, to), rate, fee })
    total += fee
  }
  if (simplified) total = Math.round(total / 2)
  return { total, breakdown }
}
export function divorceFee(propertyAmount: number): number {
  const base = 200
  return propertyAmount > 200_000 ? base + Math.round((propertyAmount - 200_000) * 0.005) : base
}
export function laborFee(): number { return 10 }
export function nonPropertyFee(): number { return 100 }
export function preservationFee(amount: number): number {
  if (amount <= 0) return 0
  if (amount <= 1000) return 30
  if (amount <= 100_000) return Math.round(amount * 0.01) + 20
  return Math.min(5000, Math.round(1020 + (amount - 100_000) * 0.005))
}
export function executionFee(amount: number): number {
  if (amount <= 10_000) return 50
  if (amount <= 500_000) return Math.round(50 + (amount - 10_000) * 0.015)
  if (amount <= 5_000_000) return Math.round(50 + 490_000 * 0.015 + (amount - 500_000) * 0.01)
  if (amount <= 10_000_000) return Math.round(50 + 490_000 * 0.015 + 4_500_000 * 0.01 + (amount - 5_000_000) * 0.005)
  return Math.round(50 + 490_000 * 0.015 + 4_500_000 * 0.01 + 5_000_000 * 0.005 + (amount - 10_000_000) * 0.001)
}

/* ---------- 诉讼时效 ---------- */
export function addYears(date: Date, years: number): Date { const d = new Date(date); d.setFullYear(d.getFullYear() + years); return d }
export function limitationExpiry(start: string, years: number, interruptions: string[]): { expiry: Date; base: Date; cap: Date; capped: boolean } {
  const base = parseDate(start)
  const latest = [base, ...interruptions.filter(Boolean).map((s) => parseDate(s))].reduce((a, b) => (b > a ? b : a), base)
  const cap = addYears(base, 20)
  let expiry = addYears(latest, years)
  const capped = expiry > cap
  if (capped) expiry = cap
  return { expiry, base: latest, cap, capped }
}
export function daysBetween(a: Date, b: Date): number { return Math.round((b.getTime() - a.getTime()) / 86_400_000) }

/* ---------- 利息 ---------- */
export const LPR_1Y = 3.0  // 一年期 LPR（%），演示值
export function simpleInterest(principal: number, annualRate: number, from: string, to: string): { days: number; interest: number } {
  const days = Math.max(0, daysBetween(parseDate(from), parseDate(to)))
  return { days, interest: Math.round(principal * (annualRate / 100) * (days / 365) * 100) / 100 }
}

/* ---------- 中文金额大写 ---------- */
export function amountToUpper(n: number): string {
  if (!isFinite(n) || n < 0) return ''
  if (n === 0) return '零元整'
  const digits = '零壹贰叁肆伍陆柒捌玖'
  const units = ['', '拾', '佰', '仟']
  const bigUnits = ['', '万', '亿', '万亿']
  const [intPartRaw, decRaw = ''] = n.toFixed(2).split('.')
  let intStr = ''
  const intPart = intPartRaw
  const groups: string[] = []
  for (let i = intPart.length; i > 0; i -= 4) groups.unshift(intPart.slice(Math.max(0, i - 4), i))
  groups.forEach((g, gi) => {
    let s = ''
    let zero = false
    for (let i = 0; i < g.length; i++) {
      const d = Number(g[i])
      const pos = g.length - 1 - i
      if (d === 0) { zero = true } else { if (zero) s += '零'; zero = false; s += digits[d] + units[pos] }
    }
    if (s) intStr += s + bigUnits[groups.length - 1 - gi]
    else if (intStr && !intStr.endsWith('零')) intStr += '零'
  })
  intStr = intStr.replace(/零+$/, '')
  let result = intStr ? intStr + '元' : ''
  const jiao = Number(decRaw[0] ?? 0), fen = Number(decRaw[1] ?? 0)
  if (jiao === 0 && fen === 0) result += '整'
  else { if (jiao) result += digits[jiao] + '角'; else if (intStr) result += '零'; if (fen) result += digits[fen] + '分' }
  return result
}
export function fmtMoney(n: number): string { return n.toLocaleString('zh-CN', { maximumFractionDigits: 2 }) }
export function parseDate(iso: string): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(iso)
}
export function fmtDateCn(iso: string): string {
  if (!iso) return '____年__月__日'
  const d = parseDate(iso)
  if (isNaN(d.getTime())) return iso
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`
}
export function fmtDate(iso: string, lang: 'zh' | 'en'): string {
  if (!iso) return ''
  const d = parseDate(iso)
  if (isNaN(d.getTime())) return iso
  return lang === 'zh' ? fmtDateCn(iso) : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}
export function maskId(id?: string): string { return id ? id : '________' }

/* ---------- 占用费 / 违约金核验 ---------- */
export function addMonths(date: Date, n: number): Date {
  const d = new Date(date)
  const day = d.getDate()
  d.setDate(1)
  d.setMonth(d.getMonth() + n)
  d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()))
  return d
}
/** Whole months in the inclusive period [from, to], plus the leftover days. 2026-06-16 → 2026-10-15 is 4 months. */
export function monthsBetween(from: string, to: string): { months: number; days: number } {
  const start = parseDate(from)
  const end = parseDate(to)
  end.setDate(end.getDate() + 1)
  if (isNaN(start.getTime()) || isNaN(end.getTime()) || end <= start) return { months: 0, days: 0 }
  let months = 0
  let cursor = start
  for (;;) {
    const next = addMonths(start, months + 1)
    if (next > end) break
    months++
    cursor = next
  }
  return { months, days: daysBetween(cursor, end) }
}
export function occupancyFee(monthly: number, from: string, to: string): { months: number; days: number; amount: number } {
  const { months, days } = monthsBetween(from, to)
  return { months, days, amount: Math.round(monthly * months) }
}
export interface ClaimCheck { expected: number | null; warning: string | null }
const NEEDS_BASIS = new Set(['penalty', 'occupancy', 'interest'])
export function verifyClaim(claim: ProposalClaim): ClaimCheck {
  const c = claim.computation
  let expected: number | null = null
  let basis = ''
  if (c.kind === 'rate' && c.base != null && c.rate != null) {
    expected = Math.round(c.base * c.rate)
    basis = `${fmtMoney(c.base)} 元 × ${Math.round(c.rate * 10000) / 100}%`
  } else if (c.kind === 'monthly' && c.monthly != null && c.from && c.to) {
    const fee = occupancyFee(c.monthly, c.from, c.to)
    expected = fee.amount
    basis = `${fmtMoney(c.monthly)} 元/月 × ${fee.months} 个月（${fmtDateCn(c.from)}至${fmtDateCn(c.to)}${fee.days ? `，另有 ${fee.days} 天未计` : ''}）`
  } else {
    if (NEEDS_BASIS.has(claim.kind) && claim.amount != null) return { expected: null, warning: `诉讼请求“${claim.text.slice(0, 20)}…”的金额 ${fmtMoney(claim.amount)} 元缺少计算依据，请核对。` }
    return { expected: null, warning: null }
  }
  if (claim.amount == null) return { expected, warning: `诉讼请求“${claim.text.slice(0, 20)}…”未给出金额，按 ${basis} 应为 ${fmtMoney(expected)} 元。` }
  if (Math.abs(claim.amount - expected) > 1) return { expected, warning: `诉讼请求金额 ${fmtMoney(claim.amount)} 元与计算结果不符：按 ${basis} 应为 ${fmtMoney(expected)} 元。` }
  return { expected, warning: null }
}

/* ---------- 诉讼请求文字与金额一致性 ---------- */
/** True when the claim text states the amount (digits, with or without thousands separators). */
export function claimTextHasAmount(text: string, amount: number): boolean {
  const digits = text.replace(/[,，\s]/g, '')
  const whole = String(Math.round(amount))
  return digits.includes(whole) || (Number.isInteger(amount / 10000) && digits.includes(`${amount / 10000}万`))
}

/* ---------- 身份证号码推断 ---------- */
/** Sex and birth date encoded in an 18-digit PRC ID number; empty when the number is not valid enough to read. */
export function idInfo(id: string | undefined): { gender?: '男' | '女'; birthDate?: string } {
  const v = (id ?? '').trim().toUpperCase()
  if (!/^\d{17}[\dX]$/.test(v)) return {}
  const y = Number(v.slice(6, 10)), m = Number(v.slice(10, 12)), d = Number(v.slice(12, 14))
  const date = new Date(y, m - 1, d)
  const valid = y >= 1900 && date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d
  return { gender: Number(v[16]) % 2 === 1 ? '男' : '女', birthDate: valid ? `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}` : undefined }
}
