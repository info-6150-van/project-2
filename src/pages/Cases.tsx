import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Search, Eye, Quote, X } from 'lucide-react'
import { useT } from '../i18n'
import { PageHeader, Input, Select, Field, Badge, Pill, EmptyState, Button } from '../components/ui'
import { lawCases } from '../data/cases'
import { caseTypes } from '../data/caseTypes'
import { provinces } from '../lib/jurisdiction'
import { fmtDate, fmtMoney } from '../lib/calc'
import type { CaseCategory, CaseOutcome } from '../types'

const categories: CaseCategory[] = ['contract', 'lending', 'labor', 'family', 'tort', 'property', 'company', 'ip', 'consumer']
const sources = ['all', 'guiding', 'typical', 'public'] as const
type SourceFilter = (typeof sources)[number]
const sourceTone: Record<'guiding' | 'typical' | 'public', 'gold' | 'ai' | 'outline'> = { guiding: 'gold', typical: 'ai', public: 'outline' }
const outcomeTone: Record<CaseOutcome, 'success' | 'seal' | 'warning' | 'neutral'> = { plaintiff: 'success', defendant: 'seal', partial: 'warning', settled: 'neutral', withdrawn: 'neutral' }
const PAGE = 18

export default function Cases() {
  const { t, b, lang } = useT()
  const [params, setParams] = useSearchParams()
  const typeId = params.get('type') ?? ''
  const [q, setQ] = useState('')
  const [source, setSource] = useState<SourceFilter>('all')
  const [category, setCategory] = useState<CaseCategory | 'all'>('all')
  const [province, setProvince] = useState('')
  const [sort, setSort] = useState<'new' | 'views' | 'cited'>('new')
  const [limit, setLimit] = useState(PAGE)

  const activeType = typeId ? caseTypes.find((c) => c.id === typeId) : undefined

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase()
    const list = lawCases.filter((c) => {
      if (typeId && c.caseTypeId !== typeId) return false
      if (source !== 'all' && c.source !== source) return false
      if (category !== 'all' && c.category !== category) return false
      if (province && c.province !== province) return false
      if (query) {
        const hay = [c.title.zh, c.title.en, c.caseNo, c.courtName.zh, c.courtName.en, c.summary.zh, c.summary.en, ...c.tags.map((tg) => tg.zh), ...c.tags.map((tg) => tg.en)].join(' ').toLowerCase()
        if (!hay.includes(query)) return false
      }
      return true
    })
    return [...list].sort((a, c) => {
      if (sort === 'views') return c.views - a.views
      if (sort === 'cited') return c.cited - a.cited
      return a.date < c.date ? 1 : -1
    })
  }, [q, source, category, province, typeId, sort])

  const shown = filtered.slice(0, limit)
  const clearType = () => {
    const next = new URLSearchParams(params)
    next.delete('type')
    setParams(next)
  }

  return (
    <div>
      <PageHeader eyebrow={t('nav.cases')} title={t('cases.title')} desc={t('cases.subtitle')} />
      <div className="container-x py-8 sm:py-12">
        {activeType && (
          <div className="mb-4 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ink-900 py-1.5 pl-3.5 pr-2.5 text-[12.5px] font-medium text-white">
              {b(activeType.name)}
              <button onClick={clearType} aria-label="remove" className="rounded-full p-0.5 hover:bg-white/15"><X size={13} /></button>
            </span>
          </div>
        )}
        <div className="card grid gap-3 p-4 sm:grid-cols-[1.6fr_1fr_1fr]">
          <div className="relative"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" /><Input className="pl-10" value={q} onChange={(e) => { setQ(e.target.value); setLimit(PAGE) }} placeholder={t('common.searchPlaceholder')} /></div>
          <Field label=""><Select value={province} onChange={(e) => { setProvince(e.target.value); setLimit(PAGE) }}><option value="">{t('common.province')}</option>{provinces.map((p) => <option key={p.code} value={p.code}>{b(p.name)}</option>)}</Select></Field>
          <Field label=""><Select aria-label={t('cases.sortBy')} value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}><option value="new">{t('cases.sortNew')}</option><option value="views">{t('cases.sortViews')}</option><option value="cited">{t('cases.sortCited')}</option></Select></Field>
        </div>
        <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {sources.map((s) => <Pill key={s} active={source === s} onClick={() => { setSource(s); setLimit(PAGE) }}>{s === 'all' ? t('common.all') : t(`cases.${s}`)}</Pill>)}
        </div>
        <div className="mt-2 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <Pill active={category === 'all'} onClick={() => { setCategory('all'); setLimit(PAGE) }}>{t('common.all')}</Pill>
          {categories.map((c) => <Pill key={c} active={category === c} onClick={() => { setCategory(c); setLimit(PAGE) }}>{t(`gen.cat.${c}`)}</Pill>)}
        </div>
        <p className="mt-4 text-[12.5px] text-ink-400">{filtered.length} {t('common.results')}</p>
        {!filtered.length ? (
          <div className="mt-4"><EmptyState title={t('common.noResults')} /></div>
        ) : (
          <>
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              {shown.map((c) => (
                <div key={c.id} className="card p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={sourceTone[c.source]}>{t(`cases.${c.source}`)}</Badge>
                    <Badge tone={outcomeTone[c.outcome]}>{t(`cases.outcomes.${c.outcome}`)}</Badge>
                  </div>
                  <Link to={`/cases/${c.id}`} className="mt-2.5 block text-[16px] font-semibold leading-snug hover:text-gold-700">{b(c.title)}</Link>
                  <div className="mt-1 text-[12.5px] text-ink-400">{c.caseNo} · {b(c.courtName)} · {fmtDate(c.date, lang)}</div>
                  <p className="mt-2.5 line-clamp-3 text-[13.5px] leading-relaxed text-ink-600">{b(c.summary)}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">{c.tags.slice(0, 4).map((tg, i) => <span key={i} className="rounded-full bg-paper-200 px-2.5 py-0.5 text-[11px] text-ink-500">{b(tg)}</span>)}</div>
                  <div className="mt-4 flex items-center gap-4 border-t hairline pt-3 text-[12px] text-ink-400">
                    <span className="flex items-center gap-1"><Eye size={13} />{c.views}</span>
                    <span className="flex items-center gap-1"><Quote size={13} />{c.cited}</span>
                    {typeof c.amount === 'number' && <span className="ml-auto font-medium text-ink-700">¥{fmtMoney(c.amount)}</span>}
                  </div>
                </div>
              ))}
            </div>
            {filtered.length > shown.length && <div className="mt-8 text-center"><Button variant="outline" onClick={() => setLimit((n) => n + PAGE)}>{b({ zh: '加载更多', en: 'Load more' })}</Button></div>}
          </>
        )}
      </div>
    </div>
  )
}
