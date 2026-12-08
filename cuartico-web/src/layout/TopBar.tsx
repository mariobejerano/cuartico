import { ChevronLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router'
import { cn } from '@/lib/utils'
import type { UserResponse } from '../api/types'
import { ThemeToggle } from '../components/ThemeToggle'
import { listPathFrom } from '../features/products/navigation'
import { LogoMark } from './LogoMark'
import { avatarButton, sidebarFocus, sidebarIconButton } from './styles'
import { UserAvatar } from './UserAvatar'

/** Pantallas «hijas» con título propio y botón «atrás» en la barra superior del móvil (prototipo products.html). */
const PRODUCT_FORM_RE = /^\/products\/(new|[^/]+\/edit)\/?$/

/**
 * Barra superior del móvil (< 768 px), teal como la barra lateral (design system v0.2 §7.13):
 * `[▣ Cuartico ……… ☾ (MB)]`. En el formulario de producto, la marca deja sitio a «atrás» + el título de la pantalla.
 * La barra del navegador del móvil se tiñe del mismo color (`<meta name="theme-color">`, ver theme.ts).
 */
export function TopBar({ user, onOpenAccount }: { user: UserResponse; onOpenAccount: () => void }) {
  const { t } = useTranslation()
  const { pathname, state } = useLocation()
  const form = PRODUCT_FORM_RE.exec(pathname)

  return (
    <header
      className={cn(
        'sticky top-0 z-(--z-sticky) flex h-(--layout-topbar-height) items-center gap-1 md:hidden',
        'bg-sidebar ps-4 pe-2 text-sidebar-foreground',
        form && 'ps-2',
      )}
    >
      {form ? (
        <>
          <Link
            to={listPathFrom(state)}
            aria-label={t('products.back_to_list')}
            className={cn('grid size-control shrink-0 place-items-center rounded-md text-sidebar-foreground', sidebarFocus)}
          >
            <ChevronLeft aria-hidden="true" className="size-6" />
          </Link>
          {/* Solo visual: el título real de la página es su <h1>. */}
          <p aria-hidden="true" className="m-0 min-w-0 flex-1 truncate text-lg font-semibold">
            {t(form[1] === 'new' ? 'products.new' : 'products.edit_title')}
          </p>
        </>
      ) : (
        <Link
          to="/"
          aria-label={t('app.name')}
          className={cn(
            'me-auto flex items-center gap-2 rounded-md text-[1.0625rem] font-bold text-sidebar-foreground no-underline',
            sidebarFocus,
          )}
        >
          <LogoMark />
          <span aria-hidden="true">{t('app.name')}</span>
        </Link>
      )}
      <ThemeToggle className={sidebarIconButton} />
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={t('nav.account', { name: user.fullName })}
        onClick={onOpenAccount}
        className={avatarButton}
      >
        <UserAvatar fullName={user.fullName} />
      </button>
    </header>
  )
}
