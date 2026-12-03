import { cn } from '@/lib/utils'

/**
 * Monograma de Cuartico de la propuesta B (prototipo redesign-proposals.html): cuatro "cuartos", uno en ámbar.
 * SVG en línea (~400 bytes, sin descarga). Los colores son clases de Tailwind sobre tokens, así que cambian solos
 * con el tema: fondo `primary`, cuadros `primary-foreground`, acento `sidebar-primary` (ámbar).
 * Decorativo: el nombre accesible lo pone el enlace que lo contiene.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false" className={cn('size-7 shrink-0', className)}>
      <rect width="32" height="32" rx="8" className="fill-primary" />
      <rect x="8" y="8" width="7" height="7" rx="1.5" className="fill-primary-foreground" />
      <rect x="17" y="8" width="7" height="7" rx="1.5" className="fill-primary-foreground" />
      <rect x="8" y="17" width="7" height="7" rx="1.5" className="fill-primary-foreground" />
      <rect x="17" y="17" width="7" height="7" rx="1.5" className="fill-sidebar-primary" />
    </svg>
  )
}
