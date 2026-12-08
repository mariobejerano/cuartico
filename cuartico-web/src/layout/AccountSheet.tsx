import { LogOut, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { NavLink } from 'react-router'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { cn } from '@/lib/utils'
import type { UserResponse } from '../api/types'
import { hasRole } from '../auth/roles'
import { session } from '../auth/session'
import { LanguageSwitch } from '../components/LanguageSwitch'
import { MANAGE_ITEMS } from './navItems'

/** Fila de la hoja: 48 px, icono + texto (design system §7.11). */
const row = [
  'flex min-h-12 w-full items-center gap-3 rounded-md px-2 text-base text-foreground no-underline',
  'hover:bg-accent aria-[current=page]:font-semibold aria-[current=page]:text-primary',
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
].join(' ')

const sectionLabel = 'm-0 text-sm font-semibold text-muted-foreground'

/**
 * Hoja «Cuenta» / «Más» (móvil y barra contraída; design system v0.2 §7.11): nombre y rol, «Gestión» (solo ADMIN),
 * idioma y «Cerrar sesión» al final, separada. Es un `Drawer` de Base UI: sale de abajo, se cierra con el botón,
 * con Escape, tocando el fondo o deslizándola hacia abajo, y devuelve el foco al botón que la abrió.
 *
 * Componente CONTROLADO: no decide si está abierta; se lo dice el padre con `open` y le avisa con `onOpenChange`.
 * Analogía Java: como un DTO que el controller rellena, el estado vive arriba (AppLayout) y baja por props.
 */
export function AccountSheet({
  user,
  open,
  onOpenChange,
}: {
  user: UserResponse
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { t } = useTranslation()
  const close = () => onOpenChange(false)
  const logout = () => {
    close()
    void session.logout() // CA-19: la guarda de rutas nos lleva al login al quedar anónimos
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          {/* El nombre del usuario es el título de la hoja (aria-labelledby lo pone Base UI). */}
          <div className="min-w-0 py-2">
            <DrawerTitle className="truncate">{user.fullName}</DrawerTitle>
            <p className="m-0 text-sm text-muted-foreground">{t(`role.${user.role}`)}</p>
          </div>
          <DrawerClose
            render={<Button variant="ghost" size="icon" className="size-11" aria-label={t('common.close')} />}
          >
            <X aria-hidden="true" className="size-5" />
          </DrawerClose>
        </DrawerHeader>
        <DrawerBody>
          {hasRole(user, 'ADMIN') && (
            // Hoja «Más» del ADMIN (HU-15 D-4): módulos ocasionales arriba, la cuenta debajo.
            <div className="grid gap-1">
              <p className={sectionLabel}>{t('nav.manage')}</p>
              <ul className="m-0 grid list-none gap-0.5 p-0">
                {MANAGE_ITEMS.map((item) => (
                  <li key={item.to}>
                    <NavLink to={item.to} onClick={close} className={row}>
                      <item.icon aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
                      <span>{t(item.labelKey)}</span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <LanguageSwitch variant="select" />
          <div className="border-0 border-t border-solid border-border pt-2">
            <button
              type="button"
              onClick={logout}
              className={cn(row, 'cursor-pointer border-0 bg-transparent [font-family:inherit]')}
            >
              <LogOut aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
              <span>{t('nav.logout')}</span>
            </button>
          </div>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  )
}
