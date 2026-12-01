import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { FileText } from 'lucide-react'
import { useT } from '../i18n'
import { PageHeader, Pill, Badge, Modal, Button } from '../components/ui'
import { useAppStore } from '../store'
import { docTemplates } from '../data/templates'
import type { DocTemplate } from '../types'

export default function Templates() {
  const { t, b } = useT()
  const nav = useNavigate()
  const toast = useAppStore((s) => s.toast)
  const [category, setCategory] = useState('')
  const [active, setActive] = useState<DocTemplate | null>(null)

  const categories = useMemo(() => {
    const map = new Map<string, { zh: string; en: string }>()
    for (const tpl of docTemplates) if (!map.has(tpl.category.zh)) map.set(tpl.category.zh, tpl.category)
    return [...map.values()]
  }, [])

  const filtered = category ? docTemplates.filter((tpl) => tpl.category.zh === category) : docTemplates

  return (
    <div>
      <PageHeader eyebrow={t('nav.templates')} title={t('templates.title')} desc={t('templates.subtitle')} />
      <div className="container-x py-8 sm:py-12">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <Pill active={!category} onClick={() => setCategory('')}>{t('common.all')}</Pill>
          {categories.map((c) => <Pill key={c.zh} active={category === c.zh} onClick={() => setCategory(c.zh)}>{b(c)}</Pill>)}
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tpl) => (
            <button key={tpl.id} onClick={() => setActive(tpl)} className="card flex flex-col p-5 text-left transition hover:-translate-y-0.5 hover:shadow-lift">
              <div className="flex items-start justify-between gap-2">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-ink-900 text-gold-400"><FileText size={19} /></span>
                <Badge tone="outline">{b(tpl.category)}</Badge>
              </div>
              <div className="mt-4 text-[15.5px] font-semibold">{b(tpl.name)}</div>
              <p className="mt-1.5 line-clamp-2 flex-1 text-[13px] leading-relaxed text-ink-500">{b(tpl.description)}</p>
              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t hairline pt-3 text-[11.5px] text-ink-400">
                <span>{tpl.usage.toLocaleString()} {t('templates.usage')}</span>
                <span>{tpl.fields.length} {t('templates.fields')}</span>
              </div>
              <div className="mt-1 truncate text-[11px] text-ink-300">{t('templates.basedOn')}：{b(tpl.basedOn)}</div>
            </button>
          ))}
        </div>
      </div>
      <Modal open={!!active} onClose={() => setActive(null)} title={active ? b(active.name) : undefined} wide>
        {active && (
          <div>
            <div className="doc-page !max-w-none max-h-[60vh] overflow-y-auto !p-5 !text-[13.5px] !leading-[1.9] !shadow-none sm:!p-8">
              <p className="whitespace-pre-wrap text-[13.5px]">{active.body}</p>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">{active.fields.map((f, i) => <span key={i} className="rounded-full bg-paper-200 px-2.5 py-0.5 text-[11px] text-ink-500">{b(f)}</span>)}</div>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button variant="gold" onClick={() => { navigator.clipboard.writeText(active.body); toast(t('common.copied')) }}>{t('templates.copyBody')}</Button>
              <Button variant="outline" onClick={() => nav('/generate')}>{t('templates.useInGenerator')}</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
