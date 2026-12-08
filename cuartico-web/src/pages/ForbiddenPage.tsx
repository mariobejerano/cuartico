import { Lock } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { buttonVariants } from '@/components/ui/button'
import { EmptyState } from '../components/EmptyState'
import { useDocumentTitle } from '../components/useDocumentTitle'

/**
 * «No tienes acceso a esta página» (HU-15 CA-25): para un OPERATOR que llega por URL a una página solo de ADMIN.
 * Explica el porqué y da salida, en vez de un 404 engañoso. La seguridad real es el 403 del backend.
 * El enlace toma el aspecto de botón `outline` con `buttonVariants`: navegar es un enlace, no un botón.
 */
export default function ForbiddenPage() {
  const { t } = useTranslation()
  useDocumentTitle('forbidden.title')
  return (
    <EmptyState
      as="h1"
      icon={Lock}
      title={t('forbidden.title')}
      action={
        <Link className={buttonVariants({ variant: 'outline' })} to="/products">
          {t('forbidden.go_products')}
        </Link>
      }
    >
      <p>{t('forbidden.body')}</p>
    </EmptyState>
  )
}
