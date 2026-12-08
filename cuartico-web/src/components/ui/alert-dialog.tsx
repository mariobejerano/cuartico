import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog'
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
 * Diálogo de confirmación (shadcn/ui `AlertDialog` sobre Base UI; design system v0.2 §7.10). Se ve igual que `Dialog`
 * (dialog-styles.ts), pero:
 * - `role="alertdialog"`: el lector de pantalla lo anuncia como algo que interrumpe y pide una respuesta.
 * - Pulsar fuera NO lo cierra (solo sus botones o Escape): no se confirma ni se cancela por accidente.
 * Base UI atrapa el foco, cierra con Escape, bloquea el scroll por CSSOM (sin <style>) y devuelve el foco al cerrar.
 */

const AlertDialog = AlertDialogPrimitive.Root

type WithClassName<P> = Omit<P, 'className'> & { className?: string }

function AlertDialogContent({ className, children, ...props }: WithClassName<AlertDialogPrimitive.Popup.Props>) {
  return (
    <AlertDialogPrimitive.Portal>
      <AlertDialogPrimitive.Backdrop data-slot="alert-dialog-overlay" className={dialogOverlayClass} />
      <AlertDialogPrimitive.Popup data-slot="alert-dialog-content" className={cn(dialogPopupClass, className)} {...props}>
        {children}
      </AlertDialogPrimitive.Popup>
    </AlertDialogPrimitive.Portal>
  )
}

function AlertDialogHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="alert-dialog-header" className={cn(dialogHeaderClass, className)} {...props} />
}

function AlertDialogFooter({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="alert-dialog-footer" className={cn(dialogFooterClass, className)} {...props} />
}

function AlertDialogTitle({ className, ...props }: WithClassName<AlertDialogPrimitive.Title.Props>) {
  return <AlertDialogPrimitive.Title data-slot="alert-dialog-title" className={cn(dialogTitleClass, className)} {...props} />
}

function AlertDialogDescription({ className, ...props }: WithClassName<AlertDialogPrimitive.Description.Props>) {
  // <div>: la descripción puede llevar varios párrafos y un aviso.
  return (
    <AlertDialogPrimitive.Description
      data-slot="alert-dialog-description"
      render={<div />}
      className={cn(dialogDescriptionClass, className)}
      {...props}
    />
  )
}

export { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle }
