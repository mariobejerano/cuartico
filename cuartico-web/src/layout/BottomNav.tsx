import { Menu, UserRound, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { NavLink, useLocation } from 'react-router'
import { cn } from '@/lib/utils'
import { MANAGE_ITEMS, NAV_ITEMS } from './navItems'

/** Cada pestaña: icono en una «píldora» de 56 × 30 px + texto de 12 px. Activa: píldora `brand-subtle` y texto 600. */
const tab = [
  'group flex h-full w-full flex-col items-center justify-center gap-0.5 px-0.5',
  'text-xs font-medium text-muted-foreground no-underline',
  'aria-[current=page]:font-semibold aria-[current=page]:text-foreground',
  'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
].join(' ')

function TabContent({ icon: TabIcon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <>
      <span
        className={cn(
          'grid h-[1.875rem] w-14 place-items-center rounded-full',
          'group-aria-[current=page]:bg-brand-subtle group-aria-[current=page]:text-brand-subtle-foreground',
        )}
      >
        <TabIcon aria-hidden="true" className="size-5" />
      </span>
      <span>{children}</span>
    </>
  )
}

/**
 * Barra inferior del móvil (< 768 px, design system v0.2 §7.13): Inicio · Productos · Más/Cuenta.
 * Fondo `card` con borde superior; respeta el área segura de iOS (la "barbilla" de los iPhone sin botón).
 * ADMIN ve «Más» (la hoja lleva «Gestión › Categorías»); OPERATOR ve «Cuenta», porque solo verá su cuenta (HU-15 D-4).
 */
export function BottomNav({ isAdmin, onOpenAccount }: { isAdmin: boolean; onOpenAccount: () => void }) {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const onManagePage = MANAGE_ITEMS.some((i) => pathname.startsWith(i.to))

  return (
    <nav
      aria-label={t('nav.main')}
      className={cn(
        'fixed inset-x-0 bottom-0 z-(--z-nav) md:hidden',
        'border-0 border-t border-solid border-border bg-card pb-[env(safe-area-inset-bottom)]',
      )}
    >
      <ul className="m-0 grid h-(--layout-bottomnav-height) list-none grid-cols-3 px-2 py-0">
        {NAV_ITEMS.map((item) => (
          <li key={item.to}>
            <NavLink to={item.to} end={item.to === '/'} className={tab}>
              <TabContent icon={item.icon}>{t(item.labelKey)}</TabContent>
            </NavLink>
          </li>
        ))}
        <li>
          <button
            type="button"
            aria-haspopup="dialog"
            aria-current={isAdmin && onManagePage ? 'page' : undefined}
            onClick={onOpenAccount}
            className={cn(tab, 'cursor-pointer border-0 bg-transparent py-0 [font-family:inherit]')}
          >
            <TabContent icon={isAdmin ? Menu : UserRound}>{t(isAdmin ? 'nav.more' : 'nav.account_short')}</TabContent>
          </button>
        </li>
      </ul>
    </nav>
  )
}
