import { useT } from '../i18n'
import { LinkButton } from '../components/ui'
export default function NotFound() {
  const { t } = useT()
  return (
    <div className="container-x flex flex-col items-center py-32 text-center">
      <div className="font-display text-7xl font-semibold text-ink-200">404</div>
      <h1 className="mt-2 text-2xl font-semibold">{t('common.pageNotFound')}</h1>
      <LinkButton to="/" className="mt-6">{t('common.backHome')}</LinkButton>
    </div>
  )
}
