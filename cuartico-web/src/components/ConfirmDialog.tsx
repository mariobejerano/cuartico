import { useRef, type ReactNode } from 'react'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button, ButtonSpinner } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'

interface ConfirmDialogProps {
  open: boolean
  title: ReactNode
  children?: ReactNode
  /** Sin `cancelLabel` es un diálogo informativo: un solo botón (p. ej. «Entendido»). Escape sigue llamando a `onCancel`. */
  cancelLabel?: string
  confirmLabel: ReactNode
  onCancel: () => void
  onConfirm: () => void
  /** Mientras se confirma (petición en curso): botones deshabilitados y spinner. */
  busy?: boolean
  /**
   * `alert` (por defecto): confirmar o avisar → `AlertDialog` (`role="alertdialog"`).
   * `form`: el diálogo PIDE DATOS (p. ej. talla y color al convertir) → `Dialog` (`role="dialog"`); el foco va al primer campo.
   */
  kind?: 'alert' | 'form'
}

const PARTS = {
  alert: {
    Root: AlertDialog,
    Content: AlertDialogContent,
    Header: AlertDialogHeader,
    Title: AlertDialogTitle,
    Description: AlertDialogDescription,
    Footer: AlertDialogFooter,
  },
  form: {
    Root: Dialog,
    Content: DialogContent,
    Header: DialogHeader,
    Title: DialogTitle,
    Description: DialogDescription,
    Footer: DialogFooter,
  },
} as const

/**
 * Diálogo de confirmación sobre Base UI (TT-19; design system v0.2 §7.10). Desde la fase 4 confirma con `AlertDialog`
 * (antes, `Dialog` con «pulsar fuera no cierra»): el lector de pantalla lo anuncia como una pregunta que hay que
 * responder. Base UI atrapa el foco, cierra con Escape y, al cerrarse, devuelve el foco al botón que lo abrió.
 * El botón de confirmar es primario y NO rojo: lo usamos para acciones reversibles (desactivar, descartar cambios);
 * el rojo se reserva a lo irreversible (design system §3.1).
 *
 * Foco al abrir (§7.10): el primer elemento enfocable. En una confirmación es «Cancelar» (va antes en el código, aunque
 * en móvil se pinte debajo); en un diálogo que pide datos, el primer campo.
 *
 * Es un diálogo "controlado": React decide si está abierto (`open`). Base UI solo nos avisa de que el usuario quiere
 * cerrarlo (`onOpenChange(false)` por Escape) y somos nosotros quienes llamamos a `onCancel`.
 */
export function ConfirmDialog({
  open,
  title,
  children,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
  busy,
  kind = 'alert',
}: ConfirmDialogProps) {
  // Botón que tenía el foco al abrir, para devolvérselo al cerrar.
  const returnTo = useRef<HTMLElement | null>(null)
  const { Root, Content, Header, Title, Description, Footer } = PARTS[kind]

  return (
    <Root
      open={open}
      onOpenChange={(next) => {
        if (!next && !busy) onCancel() // Escape: lo decide React (onCancel), nunca mientras hay una petición en curso
      }}
      // Como el <dialog> nativo: pulsar fuera no cierra (AlertDialog ya se comporta así).
      {...(kind === 'form' ? { disablePointerDismissal: true } : {})}
    >
      <Content
        initialFocus={() => {
          // Se llama justo al abrir, antes de mover el foco dentro del diálogo.
          returnTo.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
          return true
        }}
        finalFocus={() => {
          // Si el botón ya no existe (p. ej. la fila desactivada salió del listado): al inicio del contenido.
          const target = returnTo.current
          return target?.isConnected ? target : (document.getElementById('main') ?? true)
        }}
      >
        <Header>
          <Title>{title}</Title>
          {children && <Description>{children}</Description>}
        </Header>
        <Footer>
          {cancelLabel && (
            <Button variant="outline" onClick={onCancel} disabled={busy}>
              {cancelLabel}
            </Button>
          )}
          <Button onClick={onConfirm} disabled={busy} aria-busy={busy || undefined}>
            {busy && <ButtonSpinner />}
            {confirmLabel}
          </Button>
        </Footer>
      </Content>
    </Root>
  )
}
