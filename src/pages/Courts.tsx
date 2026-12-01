import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { Search, MapPin, Landmark, ArrowRight, FileText } from 'lucide-react'
import { useT } from '../i18n'
import { PageHeader, Input, Select, Field, Badge, Pill } from '../components/ui'
import { courts } from '../data/courts'
import { regionSpecs } from '../data/specs'
import { provinces, children, region } from '../lib/jurisdiction'
import type { CourtLevel } from '../types'

export default function Courts() {
  const { t, b } = useT()
  const [q, setQ] = useState('')
  const [prov, setProv] = useState('')
  const [city, setCity] = useState('')
  const [level, setLevel] = useState<CourtLevel | 'all'>('all')
  const [tab, setTab] = useState<'courts' | 'specs'>('courts')
  const cities = prov ? children(prov) : []
  const list = useMemo(() => courts.filter((c) => (!prov || c.province === prov) && (!city || c.city === city) && (level === 'all' || c.level === level) && (!q || [c.name.zh, c.name.en, c.shortName.zh, c.address.zh, c.caseNoPrefix].some((s) => s.toLowerCase().includes(q.toLowerCase())))), [q, prov, city, level])
  const shown = list.slice(0, 120)

  return (
    <div>
      <PageHeader eyebrow={t('nav.courts')} title={t('courts.title')} desc={t('courts.subtitle')}>
        <div className="flex gap-2">
          <button onClick={() => setTab('courts')} className={tab === 'courts' ? 'rounded-full bg-gold-500 px-4 py-2 text-[13px] font-semibold text-ink-950' : 'rounded-full border border-white/15 px-4 py-2 text-[13px] text-ink-200'}>{t('nav.courts')}</button>
          <button onClick={() => setTab('specs')} className={tab === 'specs' ? 'rounded-full bg-gold-500 px-4 py-2 text-[13px] font-semibold text-ink-950' : 'rounded-full border border-white/15 px-4 py-2 text-[13px] text-ink-200'}>{t('courts.regionSpecs')}</button>
        </div>
      </PageHeader>
      <div className="container-x py-8 sm:py-12">
        {tab === 'courts' ? (
          <>
            <div className="card grid gap-3 p-4 sm:grid-cols-[1.4fr_1fr_1fr]">
              <div className="relative"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" /><Input className="pl-10" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('common.searchPlaceholder')} /></div>
              <Field label=""><Select value={prov} onChange={(e) => { setProv(e.target.value); setCity('') }}><option value="">{t('common.province')}</option>{provinces.map((p) => <option key={p.code} value={p.code}>{b(p.name)}</option>)}</Select></Field>
              <Field label=""><Select value={city} onChange={(e) => setCity(e.target.value)} disabled={!cities.length}><option value="">{t('common.city')}</option>{cities.map((p) => <option key={p.code} value={p.code}>{b(p.name)}</option>)}</Select></Field>
            </div>
            <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              {(['all', 'basic', 'intermediate', 'high'] as const).map((l) => <Pill key={l} active={level === l} onClick={() => setLevel(l)}>{l === 'all' ? t('common.all') : t(`gen.${l}`)}</Pill>)}
              <span className="ml-auto shrink-0 text-[12.5px] text-ink-400">{list.length} {t('courts.found')}</span>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((c) => (
                <Link key={c.id} to={`/courts/${c.id}`} className="card group p-4 transition hover:-translate-y-0.5 hover:shadow-lift">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-paper-200 text-ink-700 transition group-hover:bg-ink-900 group-hover:text-gold-400"><Landmark size={18} /></span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[15px] font-semibold">{b(c.name)}</div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5"><Badge tone="outline">{t(`gen.${c.level}`)}</Badge><span className="text-[11.5px] text-ink-400">{c.caseNoPrefix}</span>{c.tags?.map((tg) => <Badge key={tg} tone="ai">{t(`courts.${tg}` as 'courts.internet')}</Badge>)}</div>
                      <div className="mt-2 flex items-start gap-1 text-[12px] text-ink-400"><MapPin size={12} className="mt-0.5 shrink-0" /><span className="line-clamp-1">{b(c.address)}</span></div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
            {list.length > shown.length && <p className="mt-6 text-center text-[13px] text-ink-400">{shown.length} / {list.length}</p>}
          </>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {regionSpecs.map((s) => (
              <Link key={s.id} to={`/courts/${courts.find((c) => c.specId === s.id && c.level === 'high')?.id ?? ''}`} className="card group p-5 transition hover:-translate-y-0.5 hover:shadow-lift">
                <div className="flex items-center justify-between"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink-900 text-gold-400"><FileText size={17} /></span><span className="text-[12px] text-ink-400">{courts.filter((c) => c.specId === s.id).length} {t('courts.found')}</span></div>
                <div className="mt-4 text-[15px] font-semibold">{b(region(s.regionCode)?.name)}</div>
                <div className="mt-0.5 text-[12.5px] text-ink-400">{b(s.name)}</div>
                <dl className="mt-3 space-y-1 text-[12.5px] text-ink-600"><div>{b(s.bodyFont)}</div><div>{b(s.copies)}</div><div className="text-ink-400">{b(s.onlinePlatform)}</div></dl>
                <div className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-medium text-gold-700">{t('courts.viewSpec')}<ArrowRight size={13} /></div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
