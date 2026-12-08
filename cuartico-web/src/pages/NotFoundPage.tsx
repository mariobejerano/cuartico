import { FileQuestionMark } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { buttonVariants } from '@/components/ui/button'
import { EmptyState } from '../components/EmptyState'
import { useDocumentTitle } from '../components/useDocumentTitle'

/** Ruta desconocida dentro del panel (HU-01 CA-26). «Ir al inicio» es la única salida: botón principal. */
export default function NotFoundPage() {
  const { t } = useTranslation()
  useDocumentTitle('not_found.page_title')
  return (
    <EmptyState
      as="h1"
      icon={FileQuestionMark}
      title={t('not_found.title')}
      action={
        <Link className={buttonVariants()} to="/">
          {t('not_found.home_link')}
        </Link>
      }
    >
      <p>{t('not_found.body')}</p>
    </EmptyState>
  )
}
