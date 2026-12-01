import { useMemo, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useT } from '../../i18n'
import { PageHeader, Field, Input, Select, Button, Badge, Callout } from '../../components/ui'
import { limitationExpiry, daysBetween, fmtDate } from '../../lib/calc'

const periods = [
  { years: 3, label: { zh: '3 年（普通诉讼时效，民法典第188条）', en: '3 years (ordinary limitation, Civil Code art. 188)' } },
  { years: 1, label: { zh: '1 年（劳动仲裁时效）', en: '1 year (labour arbitration)' } },
  { years: 4, label: { zh: '4 年（国际货物买卖合同）', en: '4 years (international sale of goods)' } },
  { years: 20, label: { zh: '20 年（最长保护期）', en: '20 years (maximum protection period)' } },
] as const

function Tick({ pct, label }: { pct: number; label: string }) {
  return (
    <div className="absolute top-1/2 -translate-y-1/2" style={{ left: `${Math.min(100, Math.max(0, pct))}%` }}>
      <span className="block h-3 w-3 -translate-x-1/2 rounded-full border-2 border-white bg-ink-900 shadow" />
      <span className="absolute top-4 left-1/2 w-max -translate-x-1/2 whitespace-nowrap text-[11px] text-ink-500">{label}</span>
    </div>
  )
}

export default function LimitationCalc() {
  const { t, b, lang } = useT()
  const [start, setStart] = useState('2023-01-15')
  const [years, setYears] = useState(3)
  const [interruptions, setInterruptions] = useState<string[]>([])

  const { expiry, base, cap, capped } = useMemo(() => limitationExpiry(start, years, interruptions), [start, years, interruptions])
  const remaining = daysBetween(new Date(), expiry)
  const totalSpan = Math.max(1, daysBetween(base, cap))
  const todayPct = (daysBetween(base, new Date()) / totalSpan) * 100
  const expiryPct = (daysBetween(base, expiry) / totalSpan) * 100

  return (
    <div>
      <PageHeader eyebrow={t('nav.tools')} title={t('tools.limitation')} desc={t('tools.limitationDesc')} />
      <div className="container-x grid gap-6 py-8 sm:py-12 lg:grid-cols-[420px_1fr]">
        <div className="h-fit space-y-5 card p-5 sm:p-6 lg:sticky lg:top-20">
          <Field label={t('tools.startDate')}>
            <Input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
          </Field>
          <Field label={t('tools.period')}>
            <Select value={years} onChange={(e) => setYears(Number(e.target.value))}>
              {periods.map((p) => <option key={p.years} value={p.years}>{b(p.label)}</option>)}
            </Select>
          </Field>
          <div>
            <div className="mb-1.5 text-[13px] font-medium text-ink-700">{t('tools.interruptions')}</div>
            <div className="space-y-2">
              {interruptions.map((d, i) => (
                <div key={i} className="flex gap-2">
                  <Input type="date" value={d} onChange={(e) => setInterruptions(interruptions.map((x, j) => (j === i ? e.target.value : x)))} />
                  <Button type="button" variant="ghost" size="sm" onClick={() => setInterruptions(interruptions.filter((_, j) => j !== i))} aria-label="remove"><Trash2 size={15} className="text-seal-500" /></Button>
                </div>
              ))}
            </div>
            <Button type="button" variant="outline" size="sm" className="mt-2 w-full" onClick={() => setInterruptions([...interruptions, ''])}><Plus size={14} />{t('tools.addInterruption')}</Button>
          </div>
        </div>

        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="card p-6">
              <div className="text-[12.5px] text-ink-500">{t('tools.expiry')}</div>
              <div className="mt-1 font-display text-3xl font-semibold text-ink-900 sm:text-4xl">{fmtDate(expiry.toISOString(), lang)}</div>
            </div>
            <div className="card p-6">
              <div className="text-[12.5px] text-ink-500">{t('tools.remaining')}</div>
              {remaining >= 0 ? (
                <div className="mt-1 font-display text-3xl font-semibold tabular-nums text-ink-900 sm:text-4xl">{remaining}</div>
              ) : (
                <div className="mt-2"><Badge tone="seal">{t('tools.expired')}</Badge></div>
              )}
            </div>
          </div>
          <div className="card flex items-center justify-between p-5 text-[13.5px]">
            <span className="text-ink-500">{t('tools.maxProtection')}</span>
            <span className="font-medium">{fmtDate(cap.toISOString(), lang)}</span>
          </div>
          <div className="card p-6 pb-10">
            <div className="mb-8 text-[11px] font-semibold uppercase tracking-wider text-ink-400">{t('tools.period')}</div>
            <div className="relative mx-2 h-1.5 rounded-full bg-paper-200">
              <div className="absolute inset-y-0 left-0 rounded-full bg-gold-500" style={{ width: `${Math.min(100, Math.max(0, expiryPct))}%` }} />
              <Tick pct={0} label={fmtDate(base.toISOString(), lang)} />
              <Tick pct={todayPct} label={b({ zh: '今天', en: 'Today' })} />
              <Tick pct={expiryPct} label={fmtDate(expiry.toISOString(), lang)} />
            </div>
          </div>
          {capped && (
            <Callout tone="warning">
              {b({ zh: '按该起算日与中断事由计算的届满日已超过二十年最长保护期，系统已按最长保护期显示。', en: 'The computed expiry exceeds the 20-year maximum protection period; the maximum is shown instead.' })}
            </Callout>
          )}
          <Callout>
            {b({ zh: '依据《民法典》第一百八十八条、第一百九十五条：权利人提出履行请求、义务人同意履行、提起诉讼或仲裁，时效中断并重新计算。', en: 'Per Civil Code arts. 188 and 195: a demand for performance, the obligor\'s agreement to perform, or filing suit or arbitration interrupts and restarts the period.' })}
          </Callout>
        </div>
      </div>
    </div>
  )
}
