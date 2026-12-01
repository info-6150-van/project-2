import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { clsx } from 'clsx'
import { Plus, FolderOpen, Copy, Trash2, ArrowRight, Calculator, Clock3, Percent, BookOpen, Sparkles } from 'lucide-react'
import { useT } from '../i18n'
import { useDraftStore, useAppStore } from '../store'
import { caseTypes } from '../data/caseTypes'
import { guides } from '../data/guides'
import { PageHeader, Button, LinkButton, EmptyState, Badge, Modal } from '../components/ui'
import { draftProgress, autoTitle } from '../lib/compose'
import { courtById } from '../lib/jurisdiction'
import { fmtDate } from '../lib/calc'
import type { DraftStatus } from '../types'

const statusTone: Record<DraftStatus, 'neutral' | 'gold' | 'success' | 'outline'> = { draft: 'neutral', ready: 'gold', filed: 'success', closed: 'outline' }

export default function Dashboard() {
  const { t, b, lang } = useT()
  const nav = useNavigate()
  const drafts = useDraftStore((s) => s.drafts)
  const remove = useDraftStore((s) => s.remove)
  const duplicate = useDraftStore((s) => s.duplicate)
  const create = useDraftStore((s) => s.create)
  const toast = useAppStore((s) => s.toast)
  const user = useAppStore((s) => s.user)
  const [del, setDel] = useState<string | null>(null)
  const [filter, setFilter] = useState<DraftStatus | 'all'>('all')
  const sorted = [...drafts].sort((a, b2) => (a.updatedAt < b2.updatedAt ? 1 : -1)).filter((d) => filter === 'all' || d.status === filter)
  const count = (s: DraftStatus) => drafts.filter((d) => d.status === s).length

  return (
    <div>
      <PageHeader eyebrow={user ? user.name : t('nav.dashboard')} title={t('dashboard.title')} desc={t('dashboard.subtitle')}>
        <Button variant="gold" onClick={() => { const d = create(); nav(`/generate/${d.id}`) }}><Plus size={16} />{t('dashboard.newCase')}</Button>
      </PageHeader>
      <div className="container-x grid gap-8 py-8 sm:py-12 lg:grid-cols-[1fr_320px]">
        <div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[[t('dashboard.stats.total'), drafts.length, 'all'], [t('dashboard.stats.drafts'), count('draft'), 'draft'], [t('dashboard.stats.ready'), count('ready'), 'ready'], [t('dashboard.stats.filed'), count('filed'), 'filed']].map(([label, n, key]) => (
              <button key={String(key)} onClick={() => setFilter(key as DraftStatus | 'all')} className={clsx('card p-4 text-left transition', filter === key && 'border-ink-900 ring-2 ring-ink-900/10')}><div className="text-[12px] text-ink-400">{label}</div><div className="mt-1 font-display text-3xl font-semibold">{n}</div></button>
            ))}
          </div>
          {!sorted.length ? (
            <div className="mt-6"><EmptyState icon={<FolderOpen size={24} />} title={t('dashboard.empty')} desc={t('dashboard.emptyDesc')} action={<Button onClick={() => { const d = create(); nav(`/generate/${d.id}`) }}><Plus size={15} />{t('dashboard.newCase')}</Button>} /></div>
          ) : (
            <div className="mt-6 space-y-3">
              {sorted.map((d) => {
                const ct = caseTypes.find((c) => c.id === d.caseTypeId)
                const court = courtById(d.courtId)
                const pct = draftProgress(d)
                return (
                  <div key={d.id} className="card p-4 sm:p-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2"><Link to={`/generate/${d.id}`} className="text-[15.5px] font-semibold hover:text-gold-700">{d.title || autoTitle(d, ct)}</Link><Badge tone={statusTone[d.status]}>{t(`dashboard.status.${d.status}`)}</Badge></div>
                        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[12.5px] text-ink-400">{ct && <span>{b(ct.cause)}</span>}{court && <span>{b(court.name)}</span>}<span>{t('dashboard.lastEdit')} {fmtDate(d.updatedAt, lang)}</span></div>
                        <div className="mt-3 flex items-center gap-3"><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-paper-200"><div className="h-full rounded-full bg-gold-500" style={{ width: `${pct}%` }} /></div><span className="text-[11.5px] tabular-nums text-ink-400">{pct}%</span></div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <LinkButton to={`/generate/${d.id}`} size="sm" variant="primary">{t('dashboard.continueEdit')}<ArrowRight size={14} /></LinkButton>
                        <Button size="sm" variant="ghost" onClick={() => { duplicate(d.id); toast(t('common.done')) }} aria-label="duplicate"><Copy size={15} /></Button>
                        <Button size="sm" variant="ghost" onClick={() => setDel(d.id)} aria-label="delete"><Trash2 size={15} className="text-seal-500" /></Button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
        <aside className="space-y-4">
          <div className="card p-5">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">{t('dashboard.quickTools')}</h3>
            <div className="mt-3 space-y-1">
              {[['/tools/fee', Calculator, t('tools.fee')], ['/tools/limitation', Clock3, t('tools.limitation')], ['/tools/interest', Percent, t('tools.interest')], ['/assistant', Sparkles, t('nav.assistant')]].map(([to, I, label]) => { const Ic = I as typeof Calculator; return <Link key={String(to)} to={String(to)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] hover:bg-paper-100"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-paper-200 text-ink-700"><Ic size={15} /></span>{String(label)}</Link> })}
            </div>
          </div>
          <div className="card p-5">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">{t('dashboard.recentGuides')}</h3>
            <ul className="mt-3 divide-y hairline">{guides.slice(0, 4).map((g) => <li key={g.id}><Link to={`/guides/${g.id}`} className="flex items-start gap-2 py-2.5 text-[13.5px] hover:text-gold-700"><BookOpen size={14} className="mt-1 shrink-0 text-gold-600" />{b(g.title)}</Link></li>)}</ul>
          </div>
        </aside>
      </div>
      <Modal open={!!del} onClose={() => setDel(null)} title={t('common.delete')}>
        <p className="text-[14px] text-ink-600">{t('dashboard.deleteConfirm')}</p>
        <div className="mt-6 flex justify-end gap-2"><Button variant="outline" onClick={() => setDel(null)}>{t('common.cancel')}</Button><Button variant="danger" onClick={() => { if (del) remove(del); setDel(null); toast(t('common.done')) }}>{t('common.delete')}</Button></div>
      </Modal>
    </div>
  )
}
