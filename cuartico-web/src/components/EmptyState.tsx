import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface EmptyStateProps {
  /** Icono lineal de lucide-react (decorativo). */
  icon: LucideIcon
  /** Nivel del título: `h1` si el estado ES la página (403, 404); `h2` si va dentro de una página con su `h1`. */
  as?: 'h1' | 'h2'
  title: ReactNode
  children?: ReactNode
  /** La acción para salir del estado (un enlace o botón con aspecto de botón). */
  action?: ReactNode
  /** `danger`: el icono en rojo (errores al cargar). */
  tone?: 'default' | 'danger'
}

/**
 * Estado vacío / sin acceso / no encontrado (design system v0.2 §7.14): dentro de una `Card`, centrado, icono de
 * 40 px en `muted-foreground`, título de 16 px y 600, una frase de 14 px y la acción para salir de ahí.
 * Es una pieza "de composición": no es una primitiva de shadcn (`ui/`), sino una combinación de ellas que se repite
 * en varias pantallas. En la fase 3 la usan 403 y 404; en las fases 4 y 5, los vacíos de productos y categorías.
 */
export function EmptyState({ icon: IconCmp, as: Heading = 'h2', title, children, action, tone = 'default' }: EmptyStateProps) {
  return (
    <Card className="items-center px-4 py-10 text-center md:py-12">
      <IconCmp
        aria-hidden="true"
        strokeWidth={1.5}
        className={cn('size-10', tone === 'danger' ? 'text-destructive' : 'text-muted-foreground')}
      />
      <div className="grid max-w-md gap-1">
        {title && <Heading className="text-base leading-tight font-semibold">{title}</Heading>}
        {children && <div className="text-sm text-muted-foreground">{children}</div>}
      </div>
      {action}
    </Card>
  )
}
