import { cn } from '@/lib/utils'

/*
 * Clases que comparten `Dialog` y `AlertDialog` (design system v0.2 §7.10). Son solo cadenas: así los dos diálogos
 * se ven igual y un cambio de aspecto se hace en un sitio.
 */

export const dialogOverlayClass = cn(
  'fixed inset-0 z-(--z-modal) bg-overlay',
  'transition-opacity duration-(--duration-base) data-starting-style:opacity-0 motion-reduce:transition-none',
)

export const dialogPopupClass = cn(
  'fixed z-(--z-modal) overflow-auto bg-popover text-popover-foreground shadow-lg outline-none',
  'max-h-[calc(100dvh-2rem)]',
  // Móvil: hoja inferior a todo el ancho
  'inset-x-0 bottom-0 rounded-t-xl pb-[env(safe-area-inset-bottom)]',
  // Desde 768 px: centrado, como máximo 30rem
  'md:inset-x-auto md:bottom-auto md:start-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2',
  'md:w-[min(30rem,calc(100%-2rem))] md:rounded-xl md:pb-0',
  'transition-opacity duration-(--duration-base) data-starting-style:opacity-0 motion-reduce:transition-none',
)

export const dialogHeaderClass = 'grid gap-3 p-6'

/** Acciones: en móvil apiladas a todo el ancho (la principal arriba); desde 768 px en fila a la derecha. */
export const dialogFooterClass = cn('flex flex-col-reverse gap-3 px-6 pb-6 *:w-full', 'md:flex-row md:justify-end md:*:w-auto')

/** Título de diálogo: 18 px, 700 (design system §4). */
export const dialogTitleClass = 'text-lg leading-tight font-bold'

export const dialogDescriptionClass = 'grid gap-3 text-[0.9375rem] text-muted-foreground'
