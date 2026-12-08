import { CircleAlert, CloudOff } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { isApiError } from '../api/errors'
import { EmptyState } from './EmptyState'

/**
 * Error al cargar una pantalla: de red (icono sin conexión) o del servidor (con `detail` y código para soporte).
 * Lo comparten el listado de productos y el árbol de categorías. `titleKey` = título del error del servidor.
 * Desde la fase 4 de TT-19 va sobre `EmptyState` (design system v0.2 §7.14: icono + título + `detail` + [Reintentar]).
 */
export function LoadError({ error, titleKey, onRetry }: { error: unknown; titleKey: string; onRetry: () => void }) {
  const { t } = useTranslation()
  const network = !isApiError(error) || error.kind === 'network'
  return (
    <EmptyState
      icon={network ? CloudOff : CircleAlert}
      tone="danger"
      title={t(network ? 'net.unreachable_title' : titleKey)}
      action={
        <Button variant="outline" onClick={onRetry}>
          {t('common.retry')}
        </Button>
      }
    >
      <p className="m-0">{network ? t('net.unreachable_body') : (isApiError(error) && error.detail) || t('net.unexpected_generic')}</p>
      {!network && isApiError(error) && error.code && (
        <p className="m-0 mt-1 font-mono text-xs">{t('products.error_code', { code: error.code })}</p>
      )}
    </EmptyState>
  )
}
