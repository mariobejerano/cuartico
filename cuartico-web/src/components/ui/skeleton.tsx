import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/*
 * Esqueleto de carga (shadcn/ui `Skeleton`; design system v0.2 §7.14): un bloque `bg-muted` que late (pulso de
 * opacidad) con la forma de lo que va a aparecer. Sin movimiento si el sistema pide reducirlo. Es decorativo:
 * quien lo usa pone `aria-hidden` y un texto «Cargando…» para lectores de pantalla.
 */
function Skeleton({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="skeleton"
      className={cn('h-3.5 animate-pulse rounded-sm bg-muted motion-reduce:animate-none', className)}
      {...props}
    />
  )
}

export { Skeleton }
