import type { ReactNode } from 'react'
import { Icon } from './Icon'

interface AlertProps {
  /** Solo `danger`: es lo único que queda en uso (CategoryDialog). Lo nuevo usa `ui/alert`. */
  variant: 'danger'
  title?: ReactNode
  children?: ReactNode
  /** Botón opcional (p. ej. «Reintentar»). */
  action?: ReactNode
}

/**
 * Aviso del design system v0.1 (§7), con `role="alert"` (se anuncia ya). HU-01 CA-27.
 * TT-19: legado. Desde la fase 4 solo lo usa el diálogo de categorías; se borra al migrarlo (fase 5).
 * Las pantallas migradas usan `@/components/ui/alert` (Tailwind).
 */
export function Alert({ variant, title, children, action }: AlertProps) {
  return (
    <div className={`c-alert c-alert--${variant}`} role="alert">
      <Icon name="alert" />
      <div>
        {title && <strong>{title}</strong>}
        {children && <p>{children}</p>}
        {action}
      </div>
    </div>
  )
}
