import { useMemo, useState } from 'react'
import { clsx } from 'clsx'
import { useT } from '../../i18n'
import { PageHeader, Field, Input, Callout } from '../../components/ui'
import { simpleInterest, LPR_1Y, fmtMoney } from '../../lib/calc'

type RateType = 'agreed' | 'lpr'
const today = new Date().toISOString().slice(0, 10)

export default function InterestCalc() {
  const { t, b } = useT()
  const [principal, setPrincipal] = useState(300000)
  const [rateType, setRateType] = useState<RateType>('agreed')
  const [agreedRate, setAgreedRate] = useState(6)
  const [multiple, setMultiple] = useState(1)
  const [fromDate, setFromDate] = useState('2024-03-10')
  const [toDate, setToDate] = useState(today)

  const effectiveRate = rateType === 'agreed' ? agreedRate : multiple * LPR_1Y
  const { days, interest } = useMemo(() => simpleInterest(principal, effectiveRate, fromDate, toDate), [principal, effectiveRate, fromDate, toDate])
  const totalDue = principal + interest
  const capRate = 4 * LPR_1Y
  const overCap = effectiveRate > capRate
  const cappedInterest = useMemo(() => (overCap ? simpleInterest(principal, capRate, fromDate, toDate).interest : interest), [overCap, principal, capRate, fromDate, toDate, interest])

  return (
    <div>
      <PageHeader eyebrow={t('nav.tools')} title={t('tools.interest')} desc={t('tools.interestDesc')} />
      <div className="container-x grid gap-6 py-8 sm:py-12 lg:grid-cols-[420px_1fr]">
        <div className="h-fit space-y-5 card p-5 sm:p-6 lg:sticky lg:top-20">
          <Field label={t('tools.principal')}>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400">¥</span>
              <Input className="pl-8" type="number" inputMode="decimal" min={0} value={principal} onChange={(e) => setPrincipal(Number(e.target.value) || 0)} />
            </div>
          </Field>
          <div>
            <div className="mb-1.5 text-[13px] font-medium text-ink-700">{t('tools.rateType')}</div>
            <div className="inline-flex w-full rounded-xl border hairline p-1">
              <button type="button" onClick={() => setRateType('agreed')} className={clsx('h-9 flex-1 rounded-lg text-[13px] font-medium transition', rateType === 'agreed' ? 'bg-ink-900 text-white' : 'text-ink-600 hover:bg-paper-100')}>{t('tools.agreed')}</button>
              <button type="button" onClick={() => setRateType('lpr')} className={clsx('h-9 flex-1 rounded-lg text-[13px] font-medium transition', rateType === 'lpr' ? 'bg-ink-900 text-white' : 'text-ink-600 hover:bg-paper-100')}>{t('tools.lpr')}</button>
            </div>
          </div>
          {rateType === 'agreed' ? (
            <Field label={b({ zh: '约定年利率（%）', en: 'Agreed annual rate (%)' })}>
              <Input type="number" inputMode="decimal" step={0.1} min={0} value={agreedRate} onChange={(e) => setAgreedRate(Number(e.target.value) || 0)} />
            </Field>
          ) : (
            <Field label={t('tools.multiple')} hint={`${t('tools.lpr1y')} ${LPR_1Y}%`}>
              <Input type="number" inputMode="decimal" step={0.5} min={0} value={multiple} onChange={(e) => setMultiple(Number(e.target.value) || 0)} />
            </Field>
          )}
          <Field label={t('tools.fromDate')}>
            <Input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
          </Field>
          <Field label={t('tools.toDate')}>
            <Input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
          </Field>
        </div>

        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="card p-5">
              <div className="text-[12.5px] text-ink-500">{t('tools.days')}</div>
              <div className="mt-1 font-display text-3xl font-semibold tabular-nums text-ink-900">{days}</div>
            </div>
            <div className="card p-5">
              <div className="text-[12.5px] text-ink-500">{t('tools.interestDue')}</div>
              <div className="mt-1 font-display text-3xl font-semibold tabular-nums text-ink-900">¥{fmtMoney(interest)}</div>
            </div>
            <div className="card p-5">
              <div className="text-[12.5px] text-ink-500">{t('tools.totalDue')}</div>
              <div className="mt-1 font-display text-3xl font-semibold tabular-nums text-ink-900">¥{fmtMoney(totalDue)}</div>
            </div>
          </div>
          <div className="card flex items-center justify-between p-5 text-[13.5px]">
            <span className="text-ink-500">{b({ zh: '实际年利率', en: 'Effective annual rate' })}</span>
            <span className="font-medium tabular-nums">{effectiveRate.toFixed(2)}%</span>
          </div>
          <Callout tone={overCap ? 'warning' : 'success'} title={t('tools.capCheck')}>
            {overCap ? `${t('tools.capOver')} · ${b({ zh: '按上限计息应为', en: 'Interest under the cap would be' })} ¥${fmtMoney(cappedInterest)}` : t('tools.capOk')}
          </Callout>
          <p className="px-1 text-[12px] leading-relaxed text-ink-400">
            {b({ zh: '依据《最高人民法院关于审理民间借贷案件适用法律若干问题的规定》第二十五条，出借人主张的利率超过合同成立时一年期贷款市场报价利率四倍的部分，人民法院不予支持。', en: 'Per Article 25 of the SPC provisions on private lending cases, interest exceeding four times the one-year LPR at contract formation is not supported by the court.' })}
          </p>
        </div>
      </div>
    </div>
  )
}
