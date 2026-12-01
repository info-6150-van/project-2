import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import { useT } from '../i18n'
import { Badge, LinkButton } from '../components/ui'
import { lawCases } from '../data/cases'
import { statutes } from '../data/statutes'
import { fmtDate, fmtMoney } from '../lib/calc'
import type { CaseOutcome } from '../types'
import NotFound from './NotFound'

const sourceTone: Record<'guiding' | 'typical' | 'public', 'gold' | 'ai' | 'outline'> = { guiding: 'gold', typical: 'ai', public: 'outline' }
const outcomeTone: Record<CaseOutcome, 'success' | 'seal' | 'warning' | 'neutral'> = { plaintiff: 'success', defendant: 'seal', partial: 'warning', settled: 'neutral', withdrawn: 'neutral' }

function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="flex items-center gap-2 text-lg font-semibold"><span className="h-5 w-1 rounded-full bg-gold-500" />{children}</h2>
}

export default function CaseDetail() {
  const { t, b, lang, art } = useT()
  const { id } = useParams()
  const c = lawCases.find((x) => x.id === id)
  if (!c) return <NotFound />

  const related = lawCases.filter((x) => x.caseTypeId === c.caseTypeId && x.id !== c.id).slice(0, 4)
  const resolvedStatutes = c.statuteIds.map((sid) => statutes.find((s) => s.id === sid)).filter((s): s is NonNullable<typeof s> => !!s)

  return (
    <div>
      <div className="relative overflow-hidden bg-ink-900 text-white">
        <div className="absolute inset-0 grid-bg opacity-60" />
        <div className="container-x relative py-10 sm:py-14">
          <Link to="/cases" className="mb-4 inline-flex items-center gap-1 text-[13px] text-ink-300 hover:text-white"><ArrowLeft size={14} />{t('nav.cases')}</Link>
          <div className="flex flex-wrap gap-2">
            <Badge tone={sourceTone[c.source]}>{t(`cases.${c.source}`)}</Badge>
            <Badge tone={outcomeTone[c.outcome]}>{t(`cases.outcomes.${c.outcome}`)}</Badge>
            <Badge tone="outline" className="border-white/20 text-ink-200">{t(`gen.cat.${c.category}`)}</Badge>
          </div>
          <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">{b(c.title)}</h1>
          <div className="mt-3 text-[13px] text-ink-300">{c.caseNo} · {b(c.courtName)} · {fmtDate(c.date, lang)}</div>
        </div>
      </div>
      <div className="container-x grid gap-8 py-10 lg:grid-cols-[1fr_340px]">
        <div className="space-y-8">
          <section className="space-y-3">
            <SectionTitle>{t('cases.summary')}</SectionTitle>
            <p className="text-[14.5px] leading-relaxed text-ink-700">{b(c.summary)}</p>
          </section>
          <section className="space-y-3">
            <SectionTitle>{t('cases.facts')}</SectionTitle>
            <p className="whitespace-pre-line text-[14.5px] leading-relaxed text-ink-700">{b(c.facts)}</p>
          </section>
          <section className="space-y-3">
            <SectionTitle>{t('cases.holding')}</SectionTitle>
            <p className="whitespace-pre-line text-[14.5px] leading-relaxed text-ink-700">{b(c.holding)}</p>
          </section>
          <section className="space-y-3">
            <SectionTitle>{t('cases.keyPoints')}</SectionTitle>
            <ol className="space-y-2">
              {c.keyPoints.map((kp, i) => (
                <li key={i} className="flex gap-3 rounded-xl bg-paper-50 px-4 py-3 text-[14px] leading-relaxed text-ink-700">
                  <span className="shrink-0 font-display text-[15px] font-semibold text-gold-600">{String(i + 1).padStart(2, '0')}</span>
                  <span>{b(kp)}</span>
                </li>
              ))}
            </ol>
          </section>
          {!!resolvedStatutes.length && (
            <section className="space-y-3">
              <SectionTitle>{t('cases.statutes')}</SectionTitle>
              <ul className="grid gap-2 sm:grid-cols-2">
                {resolvedStatutes.map((s) => (
                  <li key={s.id}>
                    <Link to={`/laws/${s.id}`} className="block rounded-xl border hairline bg-white px-4 py-3 text-[13.5px] transition hover:border-gold-500/50 hover:bg-paper-50">
                      <span className="font-medium text-ink-900">《{b(s.lawShort)}》{art(s)}</span>
                      <span className="ml-1.5 text-ink-500">{b(s.title)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="card p-5">
            <dl className="space-y-3">
              {typeof c.amount === 'number' && (
                <div className="border-l-2 border-gold-500/60 pl-3"><dt className="text-[11px] uppercase tracking-wider text-ink-400">{t('cases.amount')}</dt><dd className="mt-0.5 text-[14px] font-medium text-ink-900">¥{fmtMoney(c.amount)}</dd></div>
              )}
              <div className="border-l-2 border-gold-500/60 pl-3"><dt className="text-[11px] uppercase tracking-wider text-ink-400">{t('cases.outcome')}</dt><dd className="mt-1"><Badge tone={outcomeTone[c.outcome]}>{t(`cases.outcomes.${c.outcome}`)}</Badge></dd></div>
              <div className="border-l-2 border-gold-500/60 pl-3"><dt className="text-[11px] uppercase tracking-wider text-ink-400">{t('cases.court')}</dt><dd className="mt-0.5 text-[13.5px] text-ink-900">{b(c.courtName)}</dd></div>
              <div className="border-l-2 border-gold-500/60 pl-3"><dt className="text-[11px] uppercase tracking-wider text-ink-400">{t('common.date')}</dt><dd className="mt-0.5 text-[13.5px] text-ink-900">{fmtDate(c.date, lang)}</dd></div>
            </dl>
            <LinkButton to={`/generate?type=${c.caseTypeId}`} variant="gold" className="mt-5 w-full">{t('cases.useTemplate')}</LinkButton>
          </div>
          {!!related.length && (
            <div className="card p-5">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">{t('cases.related')}</h3>
              <ul className="mt-3 divide-y hairline">
                {related.map((r) => (
                  <li key={r.id}>
                    <Link to={`/cases/${r.id}`} className="block py-2.5 text-[13.5px] hover:text-gold-700">
                      <span className="line-clamp-1 font-medium">{b(r.title)}</span>
                      <span className="mt-0.5 block text-[11.5px] text-ink-400">{r.caseNo}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
