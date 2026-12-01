import { Link, useParams } from 'react-router'
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react'
import { useT } from '../i18n'
import { Badge } from '../components/ui'
import { statutes } from '../data/statutes'
import { caseTypes } from '../data/caseTypes'
import { lawCases } from '../data/cases'
import { fmtDate } from '../lib/calc'
import type { CaseOutcome } from '../types'
import NotFound from './NotFound'

const outcomeTone: Record<CaseOutcome, 'success' | 'seal' | 'warning' | 'neutral'> = { plaintiff: 'success', defendant: 'seal', partial: 'warning', settled: 'neutral', withdrawn: 'neutral' }

export default function LawDetail() {
  const { t, b, lang, art } = useT()
  const { id } = useParams()
  const s = statutes.find((x) => x.id === id)
  if (!s) return <NotFound />

  const siblings = statutes.filter((x) => x.law.zh === s.law.zh).sort((a, c) => a.articleNo - c.articleNo)
  const idx = siblings.findIndex((x) => x.id === s.id)
  const prev = idx > 0 ? siblings[idx - 1] : undefined
  const next = idx >= 0 && idx < siblings.length - 1 ? siblings[idx + 1] : undefined
  const relatedTypes = caseTypes.filter((ct) => ct.statuteIds.includes(s.id))
  const relatedCases = lawCases.filter((c) => c.statuteIds.includes(s.id)).slice(0, 5)
  const otherLangLabel = lang === 'zh' ? '英文译文' : 'Chinese original'

  return (
    <div>
      <div className="relative overflow-hidden bg-ink-900 text-white">
        <div className="absolute inset-0 grid-bg opacity-60" />
        <div className="container-x relative py-10 sm:py-14">
          <Link to="/laws" className="mb-4 inline-flex items-center gap-1 text-[13px] text-ink-300 hover:text-white"><ArrowLeft size={14} />{t('nav.laws')}</Link>
          <Badge tone="gold">{b(s.lawShort)}</Badge>
          <h1 className="mt-3 text-2xl font-semibold sm:text-3xl">{art(s)} · {b(s.title)}</h1>
          <div className="mt-3 text-[13px] text-ink-300">{b(s.chapter)} · {t('laws.effective')} {fmtDate(s.effectiveDate, lang)}</div>
        </div>
      </div>
      <div className="container-x py-10">
        <div className="card p-6 sm:p-8">
          <div className="font-doc text-[15px] leading-loose whitespace-pre-line text-ink-900">{b(s.text)}</div>
        </div>
        <div className="card mt-5 p-6 sm:p-8">
          <div className="eyebrow mb-3">{otherLangLabel}</div>
          <div className="font-doc text-[14px] leading-loose whitespace-pre-line text-ink-600">{lang === 'zh' ? s.text.en : s.text.zh}</div>
        </div>

        <div className="mt-8 flex items-center justify-between gap-3 border-t hairline pt-6">
          {prev ? <Link to={`/laws/${prev.id}`} className="flex items-center gap-1.5 text-[13.5px] text-ink-600 hover:text-gold-700"><ChevronLeft size={16} />{art(prev)}</Link> : <span />}
          {next ? <Link to={`/laws/${next.id}`} className="flex items-center gap-1.5 text-[13.5px] text-ink-600 hover:text-gold-700">{art(next)}<ChevronRight size={16} /></Link> : <span />}
        </div>

        {!!relatedTypes.length && (
          <section className="mt-10">
            <h2 className="flex items-center gap-2 text-lg font-semibold"><span className="h-5 w-1 rounded-full bg-gold-500" />{t('laws.relatedTypes')}</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {relatedTypes.map((ct) => <Link key={ct.id} to={`/generate?type=${ct.id}`} className="rounded-full border hairline bg-white px-3.5 py-1.5 text-[13px] font-medium text-ink-700 transition hover:border-gold-500/60 hover:text-gold-700">{b(ct.name)}</Link>)}
            </div>
          </section>
        )}
        {!!relatedCases.length && (
          <section className="mt-8">
            <h2 className="flex items-center gap-2 text-lg font-semibold"><span className="h-5 w-1 rounded-full bg-gold-500" />{t('laws.relatedCases')}</h2>
            <ul className="mt-3 divide-y hairline rounded-2xl border hairline bg-white">
              {relatedCases.map((c) => (
                <li key={c.id}>
                  <Link to={`/cases/${c.id}`} className="flex items-center justify-between gap-3 px-4 py-3 text-[13.5px] hover:bg-paper-50">
                    <span className="truncate">{c.caseNo}</span>
                    <Badge tone={outcomeTone[c.outcome]}>{t(`cases.outcomes.${c.outcome}`)}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  )
}
