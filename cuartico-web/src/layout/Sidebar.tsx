import { LogOut } from 'lucide-react'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink } from 'react-router'
import { cn } from '@/lib/utils'
import type { UserResponse } from '../api/types'
import { hasRole } from '../auth/roles'
import { session } from '../auth/session'
import { LanguageSwitch } from '../components/LanguageSwitch'
import { ThemeToggle } from '../components/ThemeToggle'
import { useLabelTooltip } from '../components/useLabelTooltip'
import { useMediaQuery } from '../components/useMediaQuery'
import { LogoMark } from './LogoMark'
import { MANAGE_ITEMS, NAV_ITEMS, type NavItem } from './navItems'
import { avatarButton, listReset, sidebarFocus, sidebarIconButton, sidebarItem } from './styles'
import { UserAvatar } from './UserAvatar'

/** Barra contraída (solo iconos): entre 768 y 1023 px. Ahí los iconos llevan tooltip con su nombre. */
const COLLAPSED_QUERY = '(min-width: 768px) and (max-width: 1023.98px)'

/**
 * Barra lateral teal (design system v0.2 §7.13, propuesta B), desde 768 px:
 * - 768–1023 px: 64 px de ancho, solo iconos con tooltip; al pie, avatar (abre la hoja «Cuenta»), tema y salir.
 * - ≥ 1024 px: 240 px, icono + texto, grupo «Gestión» (solo ADMIN); al pie, avatar · nombre y rol · tema, idioma y salir.
 * Qué se ve en cada ancho lo decide el CSS (`hidden lg:block`…), no JavaScript; JS solo decide si hay tooltips.
 */
export function Sidebar({ user, onOpenAccount }: { user: UserResponse; onOpenAccount: () => void }) {
  const { t } = useTranslation()
  const collapsed = useMediaQuery(COLLAPSED_QUERY)
  const manageLabelId = useId()
  const avatarLabel = t('nav.account', { name: user.fullName })
  const avatarTooltip = useLabelTooltip<HTMLButtonElement>(avatarLabel, { enabled: collapsed, side: 'right' })

  return (
    <aside
      className={cn(
        'sticky top-0 hidden h-dvh flex-col gap-1 overflow-y-auto md:flex',
        'border-0 border-e border-solid border-sidebar-border bg-sidebar px-2 py-3 text-sidebar-foreground lg:px-3 lg:py-4',
      )}
    >
      <Link
        to="/"
        aria-label={t('app.name')}
        className={cn(
          'flex items-center justify-center gap-2 rounded-md pt-2 pb-4 lg:justify-start lg:px-2.5 lg:pt-1',
          'text-[1.0625rem] font-bold text-sidebar-foreground no-underline',
          sidebarFocus,
        )}
      >
        <LogoMark />
        <span aria-hidden="true" className="hidden lg:inline">
          {t('app.name')}
        </span>
      </Link>

      <nav aria-label={t('nav.main')}>
        <ul className={listReset}>
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <SidebarLink item={item} collapsed={collapsed} />
            </li>
          ))}
        </ul>
        {hasRole(user, 'ADMIN') && (
          <>
            {/*
              «Gestión»: módulos ocasionales (HU-15 D-4). Da nombre a su lista (aria-labelledby). En la barra contraída
              no se ve (sr-only, solo un espacio de separación), pero el lector de pantalla lo sigue leyendo.
            */}
            <p
              id={manageLabelId}
              className="sr-only text-xs font-medium text-sidebar-muted-foreground lg:not-sr-only lg:px-2.5 lg:pt-4 lg:pb-1"
            >
              {t('nav.manage')}
            </p>
            <ul aria-labelledby={manageLabelId} className={cn(listReset, 'mt-4 lg:mt-0')}>
              {MANAGE_ITEMS.map((item) => (
                <li key={item.to}>
                  <SidebarLink item={item} collapsed={collapsed} />
                </li>
              ))}
            </ul>
          </>
        )}
      </nav>

      <div className="mt-auto grid gap-2 border-0 border-t border-solid border-sidebar-border pt-3">
        <div className="flex flex-col items-center gap-2 lg:flex-row lg:gap-2.5 lg:ps-1">
          {/* 768–1023: el avatar es un botón que abre la hoja «Cuenta» (ahí están el nombre y el idioma). */}
          <button
            type="button"
            aria-haspopup="dialog"
            aria-label={avatarLabel}
            onClick={onOpenAccount}
            className={cn(avatarButton, 'lg:hidden')}
            {...avatarTooltip.triggerProps}
          >
            <UserAvatar fullName={user.fullName} />
          </button>
          {avatarTooltip.tooltip}
          {/* ≥ 1024: avatar decorativo con el nombre y el rol al lado; el botón de tema a la derecha (§7.12). */}
          <UserAvatar fullName={user.fullName} className="hidden lg:inline-grid" />
          <div className="hidden min-w-0 flex-1 lg:block">
            <p className="m-0 truncate text-sm leading-snug font-semibold">{user.fullName}</p>
            <p className="m-0 text-xs text-sidebar-muted-foreground">{t(`role.${user.role}`)}</p>
          </div>
          <ThemeToggle tooltipSide="right" className={sidebarIconButton} />
        </div>
        <div className="hidden px-1 lg:block">
          <LanguageSwitch variant="select" className="focus-visible:outline-sidebar-ring" />
        </div>
        <LogoutButton collapsed={collapsed} />
      </div>
    </aside>
  )
}

/**
 * Enlace de la barra lateral. `NavLink` sabe si su ruta es la actual: entonces pone `aria-current="page"` (lo leen
 * los lectores de pantalla) y nos pasa `isActive` para pintarlo: fondo `sidebar-accent` + indicador ámbar de 3 px.
 */
function SidebarLink({ item, collapsed }: { item: NavItem; collapsed: boolean }) {
  const { t } = useTranslation()
  const label = t(item.labelKey)
  const { triggerProps, tooltip } = useLabelTooltip<HTMLAnchorElement>(label, { enabled: collapsed, side: 'right' })
  const ItemIcon = item.icon
  return (
    <>
      <NavLink
        to={item.to}
        end={item.to === '/'}
        className={({ isActive }) =>
          cn(sidebarItem, isActive && 'bg-sidebar-accent font-semibold text-sidebar-accent-foreground')
        }
        {...triggerProps}
      >
        {({ isActive }) => (
          <>
            {isActive && (
              <span aria-hidden="true" className="absolute inset-y-2 -start-2 w-[3px] rounded-e-[3px] bg-sidebar-primary lg:-start-3" />
            )}
            <ItemIcon aria-hidden="true" className={cn('size-5 shrink-0', !isActive && 'text-sidebar-muted-foreground')} />
            {/* Oculto a la vista (no al lector de pantalla) en la barra contraída: sigue siendo el nombre del enlace. */}
            <span className="sr-only lg:not-sr-only">{label}</span>
          </>
        )}
      </NavLink>
      {tooltip}
    </>
  )
}

/** «Cerrar sesión» al pie de la barra (CA-19): la guarda de rutas nos lleva al login al quedar anónimos. */
function LogoutButton({ collapsed }: { collapsed: boolean }) {
  const { t } = useTranslation()
  const label = t('nav.logout')
  const { triggerProps, tooltip } = useLabelTooltip<HTMLButtonElement>(label, { enabled: collapsed, side: 'right' })
  return (
    <>
      <button
        type="button"
        onClick={() => void session.logout()}
        className={cn(sidebarItem, 'cursor-pointer border-0 bg-transparent [font-family:inherit]')}
        {...triggerProps}
      >
        <LogOut aria-hidden="true" className="size-5 shrink-0 text-sidebar-muted-foreground" />
        <span className="sr-only lg:not-sr-only">{label}</span>
      </button>
      {tooltip}
    </>
  )
}
