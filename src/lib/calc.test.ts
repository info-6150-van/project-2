import { describe, expect, it } from 'vitest'
import { addMonths, claimTextHasAmount, idInfo, monthsBetween, occupancyFee, parseDate, verifyClaim } from './calc'
import type { ProposalClaim } from './schema'

const none: ProposalClaim['computation'] = { kind: 'none', base: null, rate: null, monthly: null, from: '', to: '' }

function claim(over: Partial<ProposalClaim>): ProposalClaim {
  return { kind: 'other', text: '判令被告向原告支付款项；', amount: null, computation: none, ...over }
}

const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

describe('addMonths', () => {
  it('clamps to the last day of a shorter month', () => {
    expect(ymd(addMonths(parseDate('2026-01-31'), 1))).toBe('2026-02-28')
    expect(ymd(addMonths(parseDate('2024-01-31'), 1))).toBe('2024-02-29')
    expect(ymd(addMonths(parseDate('2026-03-31'), 1))).toBe('2026-04-30')
  })

  it('rolls over the year and keeps the day when it exists', () => {
    expect(ymd(addMonths(parseDate('2026-11-15'), 3))).toBe('2027-02-15')
    expect(ymd(addMonths(parseDate('2026-06-16'), 4))).toBe('2026-10-16')
  })

  it('does not mutate its argument', () => {
    const start = parseDate('2026-01-31')
    addMonths(start, 1)
    expect(ymd(start)).toBe('2026-01-31')
  })
})

describe('monthsBetween', () => {
  it('counts 2026-06-16 to 2026-10-15 (inclusive) as exactly 4 months', () => {
    expect(monthsBetween('2026-06-16', '2026-10-15')).toEqual({ months: 4, days: 0 })
  })

  it('reports leftover days after the whole months', () => {
    expect(monthsBetween('2026-06-16', '2026-10-20')).toEqual({ months: 4, days: 5 })
  })

  it('counts a single day as zero months and one day', () => {
    expect(monthsBetween('2026-06-16', '2026-06-16')).toEqual({ months: 0, days: 1 })
  })

  it('returns zeros for reversed dates', () => {
    expect(monthsBetween('2026-10-15', '2026-06-16')).toEqual({ months: 0, days: 0 })
  })

  it('returns zeros for unparseable dates', () => {
    expect(monthsBetween('', '2026-10-15')).toEqual({ months: 0, days: 0 })
    expect(monthsBetween('2026-06-16', 'not a date')).toEqual({ months: 0, days: 0 })
  })
})

describe('occupancyFee', () => {
  it('reproduces the lawyer count: 14,700 x 4 months = 58,800', () => {
    expect(occupancyFee(14_700, '2026-06-16', '2026-10-15')).toEqual({ months: 4, days: 0, amount: 58_800 })
  })

  it('does not pro-rate leftover days', () => {
    expect(occupancyFee(14_700, '2026-06-16', '2026-10-20')).toEqual({ months: 4, days: 5, amount: 58_800 })
  })

  it('is zero for a reversed period', () => {
    expect(occupancyFee(14_700, '2026-10-15', '2026-06-16').amount).toBe(0)
  })
})

describe('verifyClaim', () => {
  const rate = { kind: 'rate', base: 2_750_000, rate: 0.15, monthly: null, from: '', to: '' } as const
  const monthly = { kind: 'monthly', base: null, rate: null, monthly: 14_700, from: '2026-06-16', to: '2026-10-15' } as const

  it('accepts a penalty that matches base x rate', () => {
    const penalty = claim({ kind: 'penalty', text: '判令被告向原告支付违约金412500元；', amount: 412_500, computation: rate })
    expect(verifyClaim(penalty)).toEqual({ expected: 412_500, warning: null })
  })

  it('warns when the penalty amount disagrees with base x rate', () => {
    const { expected, warning } = verifyClaim(claim({ kind: 'penalty', amount: 400_000, computation: rate }))
    expect(expected).toBe(412_500)
    expect(warning).toEqual(expect.any(String))
    expect(warning).toMatch(/400,?000/)
    expect(warning).toMatch(/412,?500/)
  })

  it('warns when a computed claim has no amount', () => {
    const { expected, warning } = verifyClaim(claim({ kind: 'penalty', amount: null, computation: rate }))
    expect(expected).toBe(412_500)
    expect(warning).toContain('未给出金额')
  })

  it('tolerates a rounding difference of one yuan', () => {
    expect(verifyClaim(claim({ kind: 'penalty', amount: 412_501, computation: rate })).warning).toBeNull()
  })

  it('accepts a monthly claim that matches monthly x whole months', () => {
    const occupancy = claim({ kind: 'occupancy', amount: 58_800, computation: monthly })
    expect(verifyClaim(occupancy)).toEqual({ expected: 58_800, warning: null })
  })

  it('warns on a monthly claim with the wrong amount and mentions the unbilled days', () => {
    const { expected, warning } = verifyClaim(claim({
      kind: 'occupancy',
      amount: 60_000,
      computation: { ...monthly, to: '2026-10-20' },
    }))
    expect(expected).toBe(58_800)
    expect(warning).toContain('另有 5 天未计')
  })

  it('has nothing to check when the computation kind is none', () => {
    expect(verifyClaim(claim({ kind: 'costs', amount: null, computation: none }))).toEqual({ expected: null, warning: null })
    expect(verifyClaim(claim({ kind: 'money', amount: 1000, computation: none }))).toEqual({ expected: null, warning: null })
  })

  it('has nothing to check when the computation is incomplete', () => {
    expect(verifyClaim(claim({ amount: 1, computation: { ...rate, rate: null } }))).toEqual({ expected: null, warning: null })
    expect(verifyClaim(claim({ amount: 1, computation: { ...monthly, from: '' } }))).toEqual({ expected: null, warning: null })
  })
})

describe('verifyClaim: money claims without a computation basis', () => {
  const base = { text: '判令被告向原告支付违约金999999元；', amount: 999999, computation: { kind: 'none' as const, base: null, rate: null, monthly: null, from: '', to: '' } }
  it('flags a penalty amount that has no basis', () => {
    const { expected, warning } = verifyClaim({ ...base, kind: 'penalty' })
    expect(expected).toBeNull()
    expect(warning).toContain('缺少计算依据')
  })
  it('flags an incomplete rate computation the same way', () => {
    const { warning } = verifyClaim({ ...base, kind: 'occupancy', computation: { ...base.computation, kind: 'monthly', monthly: 14700 } })
    expect(warning).toContain('缺少计算依据')
  })
  it('leaves non-money kinds and amount-less claims alone', () => {
    expect(verifyClaim({ ...base, kind: 'deliver' }).warning).toBeNull()
    expect(verifyClaim({ ...base, kind: 'penalty', amount: null }).warning).toBeNull()
  })
})

describe('claimTextHasAmount', () => {
  it('finds the amount with or without thousands separators', () => {
    expect(claimTextHasAmount('判令被告向原告支付违约金412500元；', 412500)).toBe(true)
    expect(claimTextHasAmount('判令被告向原告支付违约金412,500元；', 412500)).toBe(true)
    expect(claimTextHasAmount('判令被告向原告支付违约金41.25万元；', 412500)).toBe(false)
    expect(claimTextHasAmount('判令被告向原告支付违约金400000元；', 412500)).toBe(false)
  })
})

describe('idInfo', () => {
  it('reads sex and birth date from an 18-digit ID number', () => {
    expect(idInfo('110101197404280068')).toEqual({ gender: '女', birthDate: '1974-04-28' })
    expect(idInfo('11010119900101123X')).toEqual({ gender: '男', birthDate: '1990-01-01' })
  })
  it('returns nothing for malformed numbers and no date for an impossible date', () => {
    expect(idInfo('12345')).toEqual({})
    expect(idInfo(undefined)).toEqual({})
    expect(idInfo('110101199013010011').birthDate).toBeUndefined()
  })
})
