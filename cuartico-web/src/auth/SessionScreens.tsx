import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ErrorAlert } from '../components/ErrorAlert'
import { messageForError } from '../components/errorMessage'
import { ServerWakingNotice } from '../components/ServerWakingNotice'
import { session } from './session'
import type { ApiError } from '../api/errors'

/**
 * Capa a pantalla completa para el arranque: tapa todo con el fondo del tema (sin destellos de otra pantalla) y
 * centra una columna de 26 rem. Mismo fondo que el login (`--login-bg`): es lo que se ve justo antes o justo después.
 */
function FullscreenStatus({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-(--z-overlay) grid place-items-center p-4 text-foreground [background:var(--login-bg)]">
      <div className="grid w-full max-w-[26rem] gap-4">{children}</div>
    </div>
  )
}

/** «Comprobando tu sesión…» a pantalla completa mientras se llama a /auth/refresh al arrancar (CA-11). */
export function CheckingSession() {
  const { t } = useTranslation()
  return (
    <FullscreenStatus>
      <div role="status" className="grid justify-items-center gap-3 text-center">
        <span
          aria-hidden="true"
          className="size-8 animate-spin rounded-full border-3 border-solid border-primary border-r-transparent motion-reduce:[animation-duration:2.4s]"
        />
        <p>{t('login.checking_session')}</p>
      </div>
      <ServerWakingNotice />
    </FullscreenStatus>
  )
}

/** No se pudo comprobar la sesión por red o servidor: se conserva el refresh y se ofrece «Reintentar» (CA-9). */
export function SessionUnreachable({ error }: { error: ApiError }) {
  return (
    <FullscreenStatus>
      <ErrorAlert message={messageForError(error)} onRetry={() => void session.bootstrap()} />
    </FullscreenStatus>
  )
}
