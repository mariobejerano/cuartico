import { Drawer as DrawerPrimitive } from '@base-ui/react/drawer'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/*
 * Hoja inferior (design system v0.2 §7.11) sobre el `Drawer` de Base UI, al estilo de shadcn/ui.
 * Base UI pone role="dialog", aria-modal y aria-labelledby (Title), atrapa el foco, cierra con Escape, con un toque
 * en el fondo y deslizando hacia abajo, y devuelve el foco al botón que la abrió. Sustituye a los `<dialog>` nativos
 * de las hojas de v0.1 (ADR-004, fase 2).
 *
 * CSP: el arrastre se mueve con variables CSS (`--drawer-swipe-movement-y`) que Base UI escribe por CSSOM
 * (`el.style.setProperty`), permitido por `style-src 'self'`; no crea `<style>`.
 *
 *   <Drawer open={open} onOpenChange={setOpen}>
 *     <DrawerContent>
 *       <DrawerHeader><DrawerTitle>…</DrawerTitle><DrawerClose …/></DrawerHeader>
 *       <DrawerBody>…</DrawerBody>
 *     </DrawerContent>
 *   </Drawer>
 */

type WithClassName<P> = Omit<P, 'className'> & { className?: string }

/** Raíz: `open` + `onOpenChange` (controlado). Se descarta deslizando hacia abajo (`swipeDirection` por defecto). */
const Drawer = DrawerPrimitive.Root

function DrawerContent({ className, children, ...props }: WithClassName<DrawerPrimitive.Popup.Props>) {
  return (
    <DrawerPrimitive.Portal>
      <DrawerPrimitive.Backdrop
        data-slot="drawer-overlay"
        className={cn(
          'fixed inset-0 z-(--z-modal) bg-overlay',
          'transition-opacity duration-(--duration-base) data-starting-style:opacity-0 data-ending-style:opacity-0',
          'data-swiping:duration-0 motion-reduce:transition-none',
        )}
      />
      <DrawerPrimitive.Viewport className="fixed inset-0 z-(--z-modal) flex items-end justify-center">
        <DrawerPrimitive.Popup
          data-slot="drawer-content"
          className={cn(
            // Ancho completo hasta 32 rem, centrada; alto máximo 85 % de la pantalla, con scroll dentro (DrawerBody).
            'flex max-h-[85svh] w-full max-w-lg flex-col rounded-t-xl bg-popover text-popover-foreground shadow-lg outline-none',
            'pb-[env(safe-area-inset-bottom)]',
            // Sigue al dedo mientras se arrastra; entra y sale deslizándose desde abajo (sin movimiento si se pide).
            '[transform:translateY(var(--drawer-swipe-movement-y,0px))] data-swiping:select-none',
            'transition-transform duration-(--duration-base) ease-(--easing-standard) data-swiping:duration-0',
            'data-starting-style:[transform:translateY(100%)] data-ending-style:[transform:translateY(100%)]',
            'motion-reduce:transition-none',
            className,
          )}
          {...props}
        >
          {/* Asa decorativa: indica que se puede deslizar hacia abajo */}
          <div aria-hidden="true" className="mx-auto mt-2 h-1 w-8 shrink-0 rounded-full bg-border" />
          {children}
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </DrawerPrimitive.Portal>
  )
}

function DrawerHeader({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div data-slot="drawer-header" className={cn('flex items-center justify-between gap-2 ps-4 pe-2 pt-1', className)} {...props} />
  )
}

function DrawerTitle({ className, ...props }: WithClassName<DrawerPrimitive.Title.Props>) {
  // Título visible de la hoja: 18 px, 700 (design system §7.11).
  return <DrawerPrimitive.Title data-slot="drawer-title" className={cn('text-lg leading-tight font-bold', className)} {...props} />
}

/** Contenido con scroll propio: si no cabe, se desplaza dentro de la hoja (la página de detrás está bloqueada). */
function DrawerBody({ className, ...props }: WithClassName<DrawerPrimitive.Content.Props>) {
  return (
    <DrawerPrimitive.Content
      data-slot="drawer-body"
      className={cn('grid gap-4 overflow-y-auto overscroll-contain px-4 pt-2 pb-4', className)}
      {...props}
    />
  )
}

const DrawerClose = DrawerPrimitive.Close

export { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerHeader, DrawerTitle }
