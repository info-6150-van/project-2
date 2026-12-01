import { useMemo, useState } from 'react'
import { clsx } from 'clsx'
import { Check, ChevronDown } from 'lucide-react'
import { useT } from '../i18n'
import { PageHeader, SectionHeading, LinkButton, Badge } from '../components/ui'
import { pricingPlans, faqs } from '../data/site'
import type { Bilingual } from '../types'

export default function Pricing() {
  const { t, b, lang } = useT()
  const [yearly, setYearly] = useState(false)
  const [faqOpen, setFaqOpen] = useState<string | null>(null)
  const pricingFaqs = faqs.filter((f) => f.category === 'pricing')

  const featureRows = useMemo(() => {
    const seen = new Map<string, Bilingual>()
    pricingPlans.forEach((p) => p.features.forEach((f) => { if (!seen.has(f.zh)) seen.set(f.zh, f) }))
    return Array.from(seen.values())
  }, [])

  return (
    <div>
      <PageHeader eyebrow={t('nav.pricing')} title={t('pricing.title')} desc={t('pricing.subtitle')} />
      <div className="container-x py-8 sm:py-12">
        <div className="flex justify-center">
          <div className="inline-flex rounded-xl border hairline p-1">
            <button type="button" onClick={() => setYearly(false)} className={clsx('h-9 rounded-lg px-4 text-[13px] font-medium transition', !yearly ? 'bg-ink-900 text-white' : 'text-ink-600 hover:bg-paper-100')}>{t('pricing.monthly')}</button>
            <button type="button" onClick={() => setYearly(true)} className={clsx('h-9 rounded-lg px-4 text-[13px] font-medium transition', yearly ? 'bg-ink-900 text-white' : 'text-ink-600 hover:bg-paper-100')}>{t('pricing.yearly')}</button>
          </div>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {pricingPlans.map((p) => {
            const price = yearly ? p.price * 10 : p.price
            return (
              <div key={p.id} className={clsx('relative rounded-3xl border p-7', p.highlighted ? 'border-ink-900 bg-ink-900 text-white shadow-lift' : 'hairline bg-white')}>
                {p.highlighted && <span className="absolute -top-3 left-6 rounded-full bg-gold-500 px-3 py-1 text-[11px] font-semibold text-ink-950">{t('pricing.mostPopular')}</span>}
                <div className="text-[13px] font-semibold uppercase tracking-wider opacity-70">{b(p.name)}</div>
                <div className="mt-3 flex flex-wrap items-baseline gap-2">
                  <span className="font-display text-5xl font-semibold">¥{price}</span>
                  <span className="text-sm opacity-60">{yearly ? (lang === 'zh' ? '/ 年' : '/ year') : b(p.period)}</span>
                  {yearly && p.price > 0 && <Badge tone="gold">{b({ zh: '省 2 个月', en: '2 months free' })}</Badge>}
                </div>
                <p className={clsx('mt-3 text-[13.5px]', p.highlighted ? 'text-ink-200' : 'text-ink-500')}>{b(p.description)}</p>
                <ul className="mt-6 space-y-2.5">
                  {p.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-[13.5px]">
                      <Check size={15} className={clsx('mt-0.5 shrink-0', p.highlighted ? 'text-gold-400' : 'text-success-500')} />
                      {b(f)}
                    </li>
                  ))}
                </ul>
                <LinkButton to={p.price === 0 ? '/generate' : '/login'} variant={p.highlighted ? 'gold' : 'outline'} className="mt-7 w-full">{b(p.cta)}</LinkButton>
              </div>
            )
          })}
        </div>

        <div className="mt-16">
          <SectionHeading title={t('pricing.compare')} />
          <div className="card mt-8 overflow-x-auto">
            <table className="w-full min-w-[560px] text-[13.5px]">
              <thead>
                <tr className="border-b hairline text-left">
                  <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-ink-400"> </th>
                  {pricingPlans.map((p) => <th key={p.id} className="px-5 py-3 text-center font-semibold">{b(p.name)}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y hairline">
                {featureRows.map((f, i) => (
                  <tr key={i}>
                    <td className="px-5 py-3">{b(f)}</td>
                    {pricingPlans.map((p) => (
                      <td key={p.id} className="px-5 py-3 text-center">
                        {p.features.some((x) => x.zh === f.zh) ? <Check size={16} className="mx-auto text-success-500" /> : <span className="text-ink-300">—</span>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mx-auto mt-20 max-w-3xl">
          <SectionHeading title={t('pricing.faqTitle')} />
          <div className="mt-10 divide-y hairline rounded-2xl border hairline bg-white">
            {pricingFaqs.map((f) => (
              <div key={f.id}>
                <button onClick={() => setFaqOpen(faqOpen === f.id ? null : f.id)} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-medium">
                  {b(f.q)}<ChevronDown size={18} className={clsx('shrink-0 text-ink-400 transition', faqOpen === f.id && 'rotate-180')} />
                </button>
                {faqOpen === f.id && <div className="px-5 pb-5 text-[14px] leading-relaxed text-ink-500 animate-fade-in">{b(f.a)}</div>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
