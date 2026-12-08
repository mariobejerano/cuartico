import { House } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { buttonVariants } from '@/components/ui/button'
import { useCurrentUser } from '../auth/useSession'
import { EmptyState } from '../components/EmptyState'
import { useDocumentTitle } from '../components/useDocumentTitle'

/** Inicio: vacío en este sprint (HU-01). Desde la fase 5 de TT-19, sobre `EmptyState` (design system v0.2 §7.14). */
export default function HomePage() {
  const { t } = useTranslation()
  useDocumentTitle('home.page_title')
  const user = useCurrentUser()
  return (
    <>
      <h1 className="text-2xl leading-tight font-bold">{t('home.title')}</h1>
      <EmptyState
        icon={House}
        title={user ? t('home.greeting', { name: user.fullName }) : null}
        action={
          <Link className={buttonVariants({ variant: 'outline' })} to="/products">
            {t('home.go_to_products')}
          </Link>
        }
      >
        <p className="m-0">{t('home.empty')}</p>
      </EmptyState>
    </>
  )
}
