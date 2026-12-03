import { Hourglass } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { netStatus } from '../api/netStatus'

/**
 * «El servidor se está despertando…» mientras alguna petición lleve más de 5 s (HU-01 CA-8; design system §7.14).
 * `useSyncExternalStore` conecta React con un almacén que vive fuera de React (`netStatus`):
 * cuando el almacén avisa, React vuelve a pintar este componente.
 */
export function ServerWakingNotice() {
  const { t } = useTranslation()
  const waking = useSyncExternalStore(netStatus.subscribe, netStatus.isWaking)
  if (!waking) return null
  return (
    <Alert variant="info">
      <Hourglass aria-hidden="true" />
      <AlertTitle>{t('net.waking_title')}</AlertTitle>
      <AlertDescription>{t('net.waking_body')}</AlertDescription>
    </Alert>
  )
}
