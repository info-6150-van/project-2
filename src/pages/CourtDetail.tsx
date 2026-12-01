import { Link, useParams } from 'react-router'
import { MapPin, Phone, Clock, Globe, Hash, Check, AlertTriangle, ArrowLeft, Sparkles } from 'lucide-react'
import { useT } from '../i18n'
import { Badge, LinkButton } from '../components/ui'
import { courts } from '../data/courts'
import { courtById, specForCourt, regionPath } from '../lib/jurisdiction'
import NotFound from './NotFound'

export default function CourtDetail() {
  const { t, b } = useT()
  const { id } = useParams()
  const court = courtById(id ?? '')
  if (!court) return <NotFound />
  const spec = specForCourt(court)
  const path = regionPath(court.district ?? court.city)
  const siblings = courts.filter((c) => c.city === court.city && c.id !== court.id).slice(0, 8)
  return (
    <div>
      <div className="relative overflow-hidden bg-ink-900 text-white">
        <div className="absolute inset-0 grid-bg opacity-60" />
        <div className="container-x relative py-10 sm:py-14">
          <Link to="/courts" className="mb-4 inline-flex items-center gap-1 text-[13px] text-ink-300 hover:text-white"><ArrowLeft size={14} />{t('nav.courts')}</Link>
          <div className="text-[12.5px] text-ink-300">{path.map((r) => b(r.name)).join(' / ')}</div>
          <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">{b(court.name)}</h1>
          <div className="mt-3 flex flex-wrap gap-2"><Badge tone="gold">{t(`gen.${court.level}`)}</Badge><Badge tone="outline" className="border-white/20 text-ink-200">{court.caseNoPrefix}</Badge>{court.tags?.map((tg) => <Badge key={tg} tone="ai">{t(`courts.${tg}` as 'courts.internet')}</Badge>)}</div>
          <div className="mt-6"><LinkButton to={`/generate?court=${court.id}`} variant="gold"><Sparkles size={16} />{t('courts.generateHere')}</LinkButton></div>
        </div>
      </div>
      <div className="container-x grid gap-8 py-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="text-lg font-semibold">{t('gen.courtInfo')}</h2>
            <dl className="mt-4 grid gap-3 text-[14px] sm:grid-cols-2">
              <div className="flex gap-2"><MapPin size={16} className="mt-0.5 shrink-0 text-gold-600" /><span>{b(court.address)}<span className="text-ink-400"> · {court.postcode}</span></span></div>
              <div className="flex gap-2"><Phone size={16} className="mt-0.5 shrink-0 text-gold-600" /><span>{court.phone}</span></div>
              <div className="flex gap-2"><Clock size={16} className="mt-0.5 shrink-0 text-gold-600" /><span>{b(court.filingHours)}</span></div>
              <div className="flex gap-2"><Globe size={16} className="mt-0.5 shrink-0 text-gold-600" /><span>{b(court.onlinePlatform)}</span></div>
              <div className="flex gap-2 sm:col-span-2"><Hash size={16} className="mt-0.5 shrink-0 text-gold-600" /><span>{t('gen.caseNoPrefix')}：（{new Date().getFullYear()}）{court.caseNoPrefix}民初____号</span></div>
            </dl>
          </section>
          {spec && (
            <section className="card overflow-hidden">
              <div className="border-b hairline bg-paper-50 p-6"><div className="eyebrow mb-1">{t('gen.specTitle')}</div><h2 className="text-lg font-semibold">{b(spec.name)}</h2><p className="mt-1 text-[12.5px] text-ink-400">{t('gen.specBasedOn')}：{b(spec.basedOn)}</p></div>
              <dl className="grid gap-x-8 gap-y-3 p-6 text-[13.5px] sm:grid-cols-2">
                {[[t('gen.paper'), b(spec.paper)], [t('gen.titleFont'), b(spec.titleFont)], [t('gen.bodyFont'), b(spec.bodyFont)], [t('gen.margins'), b(spec.margins)], [t('gen.lineSpacing'), b(spec.lineSpacing)], [t('gen.copies'), b(spec.copies)], [t('gen.signature'), b(spec.signature)], [t('gen.onlinePlatform'), b(spec.onlinePlatform)], [t('gen.feePayment'), b(spec.feePayment)], [t('gen.serviceAddressForm'), spec.serviceAddressForm ? t('gen.requiredDoc') : t('gen.notRequiredDoc')]].map(([k, v]) => (
                  <div key={k} className="border-l-2 border-gold-500/60 pl-3"><dt className="text-[11px] uppercase tracking-wider text-ink-400">{k}</dt><dd className="mt-0.5">{v}</dd></div>
                ))}
              </dl>
              <div className="grid gap-6 border-t hairline p-6 sm:grid-cols-2">
                <div><h3 className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">{t('gen.materials')}</h3><ul className="mt-2 space-y-1.5 text-[13.5px]">{spec.materials.map((m, i) => <li key={i} className="flex gap-2"><Check size={14} className="mt-0.5 shrink-0 text-success-500" />{b(m)}</li>)}</ul></div>
                <div><h3 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-warning-500"><AlertTriangle size={12} />{t('gen.notes')}</h3><ul className="mt-2 space-y-1.5 text-[13px] leading-relaxed text-ink-600">{spec.notes.map((n, i) => <li key={i}>· {b(n)}</li>)}</ul></div>
              </div>
            </section>
          )}
        </div>
        <aside className="space-y-4">
          <div className="card p-5">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">{b(regionPath(court.city).at(-1)?.name)}</h3>
            <ul className="mt-3 divide-y hairline">{siblings.map((c) => <li key={c.id}><Link to={`/courts/${c.id}`} className="flex items-center justify-between py-2.5 text-[13.5px] hover:text-gold-700"><span className="truncate">{b(c.name)}</span><span className="ml-2 shrink-0 text-[11px] text-ink-400">{c.caseNoPrefix}</span></Link></li>)}</ul>
          </div>
        </aside>
      </div>
    </div>
  )
}
