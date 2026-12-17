import { cn } from '@/lib/utils'
import { initials } from './initials'

/**
 * Círculo con las iniciales del usuario («DR»). Decorativo (`aria-hidden`): el nombre lo dice el botón que lo contiene
 * («Cuenta de Daniel Rodríguez») o el texto de al lado. Sobre la barra teal usa `sidebar-accent` (6.8:1 con blanco).
 */
export function UserAvatar({ fullName, className }: { fullName: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-grid size-8 shrink-0 place-items-center rounded-full bg-sidebar-accent text-xs font-bold text-sidebar-accent-foreground',
        className,
      )}
    >
      {initials(fullName)}
    </span>
  )
}
