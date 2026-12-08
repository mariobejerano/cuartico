import { CloudOff } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, AlertDescription } from '@/components/ui/alert'

function subscribe(onChange: () => void) {
  window.addEventListener('online', onChange)
  window.addEventListener('offline', onChange)
  return () => {
    window.removeEventListener('online', onChange)
    window.removeEventListener('offline', onChange)
  }
}

/** `false` cuando el navegador sabe que no hay red (modo avión, wifi caído). */
function useOnline(): boolean {
  return useSyncExternalStore(subscribe, () => navigator.onLine)
}

/** Aviso ámbar persistente mientras no haya conexión (design system v0.2 §7.14, «Sin conexión»). */
export function OfflineNotice() {
  const { t } = useTranslation()
  const online = useOnline()
  if (online) return null
  return (
    <Alert variant="warning">
      <CloudOff aria-hidden="true" />
      <AlertDescription>{t('common.offline')}</AlertDescription>
    </Alert>
  )
}
