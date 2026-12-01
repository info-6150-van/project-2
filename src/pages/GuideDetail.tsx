import { Link, useParams } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import { useT } from '../i18n'
import { Badge, LinkButton } from '../components/ui'
import { guides } from '../data/guides'
import { fmtDate } from '../lib/calc'
import NotFound from './NotFound'

export default function GuideDetail() {
  const { t, b, lang } = useT()
  const { id } = useParams()
  const g = guides.find((x) => x.id === id)
  if (!g) return <NotFound />

  const related = guides.filter((x) => x.category.zh === g.category.zh && x.id !== g.id).slice(0, 3)

  return (
    <div>
      <div className="relative overflow-hidden bg-ink-900 text-white">
        <div className="absolute inset-0 grid-bg opacity-60" />
        <div className="container-x relative py-10 sm:py-14">
          <Link to="/guides" className="mb-4 inline-flex items-center gap-1 text-[13px] text-ink-300 hover:text-white"><ArrowLeft size={14} />{t('nav.guides')}</Link>
          <Badge tone="gold">{b(g.category)}</Badge>
          <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">{b(g.title)}</h1>
          <div className="mt-3 text-[13px] text-ink-300">{g.readMinutes} {t('common.min')} {t('common.readTime')} · {t('common.updated')} {fmtDate(g.updatedAt, lang)}</div>
        </div>
      </div>
      <div className="container-x grid gap-8 py-10 lg:grid-cols-[1fr_280px]">
        <article className="space-y-8">
          {g.sections.map((sec, i) => (
            <section key={i} id={`s-${i}`}>
              <h2 className="text-xl font-semibold">{b(sec.heading)}</h2>
              <div className="mt-3 space-y-3">
                {b(sec.body).split('\n').filter(Boolean).map((p, pi) => <p key={pi} className="text-[15.5px] leading-[1.9] text-ink-800">{p}</p>)}
              </div>
            </section>
          ))}
        </article>
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="card p-5">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">{t('guides.toc')}</h3>
            <ul className="mt-3 space-y-2">
              {g.sections.map((sec, i) => <li key={i}><a href={`#s-${i}`} className="block text-[13.5px] text-ink-600 hover:text-gold-700">{b(sec.heading)}</a></li>)}
            </ul>
          </div>
          <div className="rounded-2xl bg-ink-900 p-5 text-white">
            <h3 className="font-serif text-[17px] font-semibold">{t('nav.generate')}</h3>
            <LinkButton to="/generate" variant="gold" className="mt-4 w-full">{t('nav.start')}</LinkButton>
          </div>
          {!!related.length && (
            <div className="card p-5">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">{b({ zh: '相关指南', en: 'Related guides' })}</h3>
              <ul className="mt-3 divide-y hairline">
                {related.map((r) => <li key={r.id}><Link to={`/guides/${r.id}`} className="block py-2.5 text-[13.5px] hover:text-gold-700">{b(r.title)}</Link></li>)}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
