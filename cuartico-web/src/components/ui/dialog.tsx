import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'
import {
  dialogDescriptionClass,
  dialogFooterClass,
  dialogHeaderClass,
  dialogOverlayClass,
  dialogPopupClass,
  dialogTitleClass,
} from './dialog-styles'

/*
 * Diálogo de shadcn/ui (estilo base-nova, primitivo de Base UI), adaptado a Cuartico (TT-19; design system v0.2 §7.10).
 * Base UI pone role="dialog", aria-modal, aria-labelledby (Title) y aria-describedby (Description), atrapa el foco,
 * cierra con Escape y devuelve el foco al cerrar. Bloquea el scroll de la página con CSSOM (sin <style>: CSP intacta).
 *
 * Cambios respecto al original de shadcn:
 * - Sin botón «X» con texto fijo «Close»: cada diálogo pone sus propios botones con t() (i18n).
 * - Hoja inferior en móvil (< 768 px), centrado en escritorio (máx. 30 rem), con los tokens de Lienzo (`bg-popover`…).
 * - Solo animación de entrada (`data-starting-style`): al cerrar desaparece al momento, como el <dialog> nativo,
 *   y no se ve el texto vaciarse mientras se anima la salida.
 *
 * Para CONFIRMAR una acción (desactivar, descartar cambios) se usa `AlertDialog` (alert-dialog.tsx), con el mismo
 * aspecto (dialog-styles.ts). `Dialog` queda para los diálogos que piden datos.
 */

const Dialog = DialogPrimitive.Root

type WithClassName<P> = Omit<P, 'className'> & { className?: string }

function DialogOverlay({ className, ...props }: WithClassName<DialogPrimitive.Backdrop.Props>) {
  return <DialogPrimitive.Backdrop data-slot="dialog-overlay" className={cn(dialogOverlayClass, className)} {...props} />
}

function DialogContent({ className, children, ...props }: WithClassName<DialogPrimitive.Popup.Props>) {
  return (
    <DialogPrimitive.Portal data-slot="dialog-portal">
      <DialogOverlay />
      <DialogPrimitive.Popup data-slot="dialog-content" className={cn(dialogPopupClass, className)} {...props}>
        {children}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  )
}

function DialogHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="dialog-header" className={cn(dialogHeaderClass, className)} {...props} />
}

function DialogFooter({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="dialog-footer" className={cn(dialogFooterClass, className)} {...props} />
}

function DialogTitle({ className, ...props }: WithClassName<DialogPrimitive.Title.Props>) {
  return <DialogPrimitive.Title data-slot="dialog-title" className={cn(dialogTitleClass, className)} {...props} />
}

function DialogDescription({ className, ...props }: WithClassName<DialogPrimitive.Description.Props>) {
  // <div> y no el <p> por defecto de Base UI: la descripción suele llevar varios párrafos (un <p> no puede contener otro).
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      render={<div />}
      className={cn(dialogDescriptionClass, className)}
      {...props}
    />
  )
}

const DialogClose = DialogPrimitive.Close

export { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogOverlay, DialogTitle }
