import { Link } from 'react-router'
import { Calculator, Clock3, Percent, ArrowRight, Sparkles } from 'lucide-react'
import { useT } from '../../i18n'
import { PageHeader, Callout } from '../../components/ui'

const tools = [
  { to: '/tools/fee', icon: Calculator, titleKey: 'tools.fee', descKey: 'tools.feeDesc' },
  { to: '/tools/limitation', icon: Clock3, titleKey: 'tools.limitation', descKey: 'tools.limitationDesc' },
  { to: '/tools/interest', icon: Percent, titleKey: 'tools.interest', descKey: 'tools.interestDesc' },
] as const

export default function Tools() {
  const { t, b } = useT()
  return (
    <div>
      <PageHeader eyebrow={t('nav.tools')} title={t('tools.title')} desc={t('tools.subtitle')} />
      <div className="container-x py-8 sm:py-12">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map(({ to, icon: Icon, titleKey, descKey }) => (
            <Link key={to} to={to} className="group card p-6 transition hover:-translate-y-0.5 hover:shadow-lift sm:p-7">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ink-900 text-gold-400 transition group-hover:scale-105">
                <Icon size={22} />
              </div>
              <h3 className="mt-5 text-[17px] font-semibold">{t(titleKey)}</h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ink-500">{t(descKey)}</p>
              <div className="mt-5 inline-flex items-center gap-1 text-[13px] font-medium text-gold-700">
                {t('tools.calc')}
                <ArrowRight size={14} className="transition group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Callout>{t('home.disclaimer')}</Callout>
          <Link to="/assistant" className="group card flex items-center justify-between gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-lift">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ai-gradient text-white"><Sparkles size={18} /></span>
              <div>
                <div className="text-[14.5px] font-semibold">{t('nav.assistant')}</div>
                <div className="mt-0.5 text-[12.5px] text-ink-400">{b({ zh: '不确定如何计算？直接问 AI 助手。', en: 'Not sure how to calculate it? Ask the AI assistant.' })}</div>
              </div>
            </div>
            <ArrowRight size={16} className="shrink-0 text-ink-400 transition group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </div>
  )
}
