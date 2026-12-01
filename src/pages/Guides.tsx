import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { useT } from '../i18n'
import { PageHeader, Pill, Badge } from '../components/ui'
import { guides } from '../data/guides'
import { fmtDate } from '../lib/calc'

export default function Guides() {
  const { t, b, lang } = useT()
  const [category, setCategory] = useState('')

  const categories = useMemo(() => {
    const map = new Map<string, { zh: string; en: string }>()
    for (const g of guides) if (!map.has(g.category.zh)) map.set(g.category.zh, g.category)
    return [...map.values()]
  }, [])

  const sorted = useMemo(() => [...guides].filter((g) => !category || g.category.zh === category).sort((a, c) => (a.updatedAt < c.updatedAt ? 1 : -1)), [category])
  const [featured, ...rest] = sorted

  return (
    <div>
      <PageHeader eyebrow={t('nav.guides')} title={t('guides.title')} desc={t('guides.subtitle')} />
      <div className="container-x py-8 sm:py-12">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <Pill active={!category} onClick={() => setCategory('')}>{t('common.all')}</Pill>
          {categories.map((c) => <Pill key={c.zh} active={category === c.zh} onClick={() => setCategory(c.zh)}>{b(c)}</Pill>)}
        </div>
        {featured && (
          <Link to={`/guides/${featured.id}`} className="group relative mt-6 block overflow-hidden rounded-3xl bg-ink-900 p-8 text-white sm:p-12">
            <div className="absolute inset-0 grid-bg opacity-60" />
            <div className="relative max-w-2xl">
              <p className="eyebrow-light mb-3">{b(featured.category)}</p>
              <h2 className="font-serif text-2xl font-semibold leading-snug sm:text-3xl">{b(featured.title)}</h2>
              <p className="mt-3 text-[14.5px] leading-relaxed text-ink-200">{b(featured.summary)}</p>
              <div className="mt-6 flex items-center gap-4 text-[12.5px] text-ink-300">
                <span>{featured.readMinutes} {t('common.min')} {t('common.readTime')}</span>
                <span className="inline-flex items-center gap-1 font-medium text-gold-400 transition-all group-hover:gap-2">{t('common.readMore')}<ArrowRight size={14} /></span>
              </div>
            </div>
          </Link>
        )}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((g) => (
            <Link key={g.id} to={`/guides/${g.id}`} className="card p-5 transition hover:-translate-y-0.5 hover:shadow-lift">
              <Badge tone="gold">{b(g.category)}</Badge>
              <h3 className="mt-3 text-[15.5px] font-semibold leading-snug">{b(g.title)}</h3>
              <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-ink-500">{b(g.summary)}</p>
              <div className="mt-4 flex items-center justify-between border-t hairline pt-3 text-[11.5px] text-ink-400">
                <span>{g.readMinutes} {t('common.min')} {t('common.readTime')}</span>
                <span>{fmtDate(g.updatedAt, lang)}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
