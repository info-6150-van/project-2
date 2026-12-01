import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { clsx } from 'clsx'
import { Search } from 'lucide-react'
import { useT } from '../i18n'
import { PageHeader, Input, Badge, Pill, EmptyState, Button } from '../components/ui'
import { statutes } from '../data/statutes'
import { fmtDate } from '../lib/calc'

const PAGE = 40

export default function Laws() {
  const { t, b, lang, art } = useT()
  const [q, setQ] = useState('')
  const [lawKey, setLawKey] = useState('')
  const [limit, setLimit] = useState(PAGE)

  const laws = useMemo(() => {
    const map = new Map<string, { zh: string; en: string; count: number }>()
    for (const s of statutes) {
      const cur = map.get(s.lawShort.zh)
      if (cur) cur.count += 1
      else map.set(s.lawShort.zh, { zh: s.lawShort.zh, en: s.lawShort.en, count: 1 })
    }
    return [...map.entries()].map(([key, v]) => ({ key, ...v }))
  }, [])

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase()
    return statutes.filter((s) => {
      if (lawKey && s.lawShort.zh !== lawKey) return false
      if (!query) return true
      const hay = [s.law.zh, s.law.en, s.article, String(s.articleNo), s.title.zh, s.title.en, s.text.zh, s.text.en, ...s.tags].join(' ').toLowerCase()
      return hay.includes(query)
    })
  }, [q, lawKey])

  const shown = filtered.slice(0, limit)
  const resetLimit = () => setLimit(PAGE)

  return (
    <div>
      <PageHeader eyebrow={t('nav.laws')} title={t('laws.title')} desc={t('laws.subtitle')} />
      <div className="container-x py-8 sm:py-12">
        <div className="mb-4 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none lg:hidden">
          <Pill active={!lawKey} onClick={() => { setLawKey(''); resetLimit() }}>{t('common.all')}</Pill>
          {laws.map((l) => <Pill key={l.key} active={lawKey === l.key} onClick={() => { setLawKey(l.key); resetLimit() }}>{lang === 'zh' ? l.zh : l.en}</Pill>)}
        </div>
        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          <aside className="hidden lg:block lg:sticky lg:top-24 lg:self-start">
            <div className="card p-2">
              <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-ink-400">{t('laws.browseBy')}</div>
              <button onClick={() => { setLawKey(''); resetLimit() }} className={clsx('flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-[13.5px] transition', !lawKey ? 'bg-ink-900 text-white' : 'text-ink-700 hover:bg-paper-100')}>
                <span>{t('common.all')}</span><span className="text-[11.5px] opacity-60">{statutes.length}</span>
              </button>
              {laws.map((l) => (
                <button key={l.key} onClick={() => { setLawKey(l.key); resetLimit() }} className={clsx('flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-[13.5px] transition', lawKey === l.key ? 'bg-ink-900 text-white' : 'text-ink-700 hover:bg-paper-100')}>
                  <span className="truncate">{lang === 'zh' ? l.zh : l.en}</span><span className="ml-2 shrink-0 text-[11.5px] opacity-60">{l.count}</span>
                </button>
              ))}
            </div>
          </aside>
          <div>
            <div className="relative mb-5"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" /><Input className="pl-10" value={q} onChange={(e) => { setQ(e.target.value); resetLimit() }} placeholder={t('common.searchPlaceholder')} /></div>
            {!filtered.length ? <EmptyState title={t('common.noResults')} /> : (
              <>
                <div className="space-y-3">
                  {shown.map((s) => (
                    <Link key={s.id} to={`/laws/${s.id}`} className="card block p-4 transition hover:-translate-y-0.5 hover:shadow-lift sm:p-5">
                      <div className="flex flex-wrap items-center gap-2"><Badge tone="outline">{b(s.lawShort)}</Badge><span className="text-[13.5px] font-semibold">{art(s)}</span></div>
                      <div className="mt-1.5 text-[15px] font-medium text-ink-900">{b(s.title)}</div>
                      <p className="mt-1.5 line-clamp-3 text-[13.5px] leading-relaxed text-ink-600">{b(s.text)}</p>
                      <div className="mt-3 flex items-center gap-2 text-[11.5px] text-ink-400"><span>{b(s.chapter)}</span><span>·</span><span>{t('laws.effective')} {fmtDate(s.effectiveDate, lang)}</span></div>
                    </Link>
                  ))}
                </div>
                {filtered.length > shown.length && <div className="mt-8 text-center"><Button variant="outline" onClick={() => setLimit((n) => n + PAGE)}>{b({ zh: '加载更多', en: 'Load more' })}</Button></div>}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
