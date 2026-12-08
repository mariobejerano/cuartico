import { CircleAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import type { UiMessage } from './errorMessage'

/**
 * Pinta un `UiMessage` de error, con «Reintentar» si procede (design system v0.2 §7.14: `Alert` `danger`, icono +
 * título + texto). Desde la fase 3 de TT-19 va sobre la primitiva `ui/alert` (Tailwind), igual que los avisos de red.
 * `role="alert"`: se anuncia en cuanto aparece.
 */
export function ErrorAlert({ message, onRetry }: { message: UiMessage; onRetry?: () => void }) {
  const { t } = useTranslation()
  const text = message.text ?? (message.bodyKey && t(message.bodyKey))
  return (
    <Alert variant="danger">
      <CircleAlert aria-hidden="true" />
      {message.titleKey && <AlertTitle>{t(message.titleKey)}</AlertTitle>}
      <AlertDescription>
        {text && <p>{text}</p>}
        {message.retry && onRetry && (
          <Button variant="outline" size="sm" className="mt-1 justify-self-start" onClick={onRetry}>
            {t('common.retry')}
          </Button>
        )}
      </AlertDescription>
    </Alert>
  )
}
