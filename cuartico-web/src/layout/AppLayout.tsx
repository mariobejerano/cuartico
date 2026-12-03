import { lazy, Suspense, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Outlet } from 'react-router'
import { cn } from '@/lib/utils'
import { hasRole } from '../auth/roles'
import { useCurrentUser } from '../auth/useSession'
import { OfflineNotice } from '../components/OfflineNotice'
import { ServerWakingNotice } from '../components/ServerWakingNotice'
import { ToastProvider } from '../components/toast'
import { BottomNav } from './BottomNav'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'

// La hoja «Cuenta» (Drawer de Base UI, ~10 KB gzip) va en su propio trozo: no hace falta para pintar el panel.
const loadAccountSheet = () => import('./AccountSheet')
const AccountSheet = lazy(() => loadAccountSheet().then((m) => ({ default: m.AccountSheet })))

/**
 * Esqueleto del panel (HU-01 CA-24; design system v0.2 §7.13, propuesta B):
 * - móvil (< 768 px): barra superior teal + barra inferior «Inicio · Productos · Más/Cuenta»;
 * - tablet (768–1023 px): barra lateral teal de iconos (64 px);
 * - escritorio (≥ 1024 px): barra lateral teal con textos (240 px) y la cuenta al pie.
 *
 * Es una rejilla CSS de dos columnas desde 768 px: `[barra lateral | contenido]`. Qué se ve en cada tamaño lo
 * decide el CSS (`md:hidden`, `hidden md:flex`), no JavaScript: así no hay saltos al cargar.
 * `<Outlet />` es el hueco donde el router pinta la página actual (como un `th:replace` de Thymeleaf).
 */
export function AppLayout() {
  const { t } = useTranslation()
  const user = useCurrentUser()
  const [accountOpen, setAccountOpen] = useState(false)
  // La hoja se monta la primera vez que se abre y ya se queda (para poder animar el cierre).
  const [accountUsed, setAccountUsed] = useState(false)

  // Efecto = "después de pintar": con el panel ya en pantalla, se descarga la hoja en segundo plano.
  useEffect(() => {
    void loadAccountSheet()
  }, [])

  if (!user) return null // RequireAuth ya lo garantiza; esto solo satisface a TypeScript
  const openAccount = () => {
    setAccountUsed(true)
    setAccountOpen(true)
  }

  return (
    <div
      className={cn(
        'min-h-dvh bg-background text-foreground',
        'md:grid md:grid-cols-[var(--layout-sidebar-collapsed)_minmax(0,1fr)]',
        'lg:grid-cols-[var(--layout-sidebar-width)_minmax(0,1fr)]',
      )}
    >
      {/* Primer elemento enfocable: con el teclado, un Tab y Enter saltan toda la navegación (WCAG 2.4.1). */}
      <a
        href="#main"
        className={cn(
          'fixed start-2 top-2 z-(--z-toast) -translate-y-[calc(100%+1rem)] focus:translate-y-0',
          'rounded-md bg-card px-4 py-2 text-foreground shadow-md',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        )}
      >
        {t('common.skip_to_content')}
      </a>

      <Sidebar user={user} onOpenAccount={openAccount} />

      <div className="flex min-h-dvh min-w-0 flex-col">
        <TopBar user={user} onOpenAccount={openAccount} />

        {/* tabIndex -1: enfocable por código (skip-link, foco tras borrar…) pero fuera del orden del Tab. */}
        <main
          id="main"
          tabIndex={-1}
          className={cn(
            'grid w-full max-w-(--layout-content-max) flex-1 content-start gap-4 p-4 outline-none md:p-8',
            // En móvil, hueco para la barra inferior fija (64 px) y el botón flotante de «Nuevo».
            'pb-[calc(var(--layout-bottomnav-height)+2rem+env(safe-area-inset-bottom))] md:pb-8',
          )}
        >
          {/* Avisos persistentes arriba del contenido (§7.14); `empty:hidden` quita el hueco si no hay ninguno. */}
          <div className="grid gap-3 empty:hidden">
            <OfflineNotice />
            <ServerWakingNotice />
          </div>
          <ToastProvider>
            <Suspense fallback={<PageSpinner label={t('common.loading')} />}>
              <Outlet />
            </Suspense>
          </ToastProvider>
        </main>

        <BottomNav isAdmin={hasRole(user, 'ADMIN')} onOpenAccount={openAccount} />
      </div>

      {accountUsed && (
        <Suspense fallback={null}>
          <AccountSheet user={user} open={accountOpen} onOpenChange={setAccountOpen} />
        </Suspense>
      )}
    </div>
  )
}

/** Mientras se descarga el código de la página (carga diferida de rutas). */
function PageSpinner({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-label={label}
      className="mx-auto my-8 size-8 animate-spin rounded-full border-3 border-solid border-primary border-r-transparent motion-reduce:[animation-duration:2.4s]"
    />
  )
}
