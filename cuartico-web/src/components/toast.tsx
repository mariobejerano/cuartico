/* eslint-disable react-refresh/only-export-components -- el proveedor y su hook van juntos a propósito */
import { CircleAlert, CircleCheck, X } from 'lucide-react'
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export interface ToastInput {
  /** Texto ya traducido (con el nombre del producto dentro, p. ej. «Producto «Arroz» creado.»). */
  text: string
  variant?: 'success' | 'danger'
  /** Botón opcional, p. ej. «Deshacer». */
  action?: { label: string; run: () => void }
}
interface ToastItem extends ToastInput {
  id: number
}

const AUTO_CLOSE_MS = 5_000
const MAX_TOASTS = 3

type ShowToast = (toast: ToastInput) => void
const ToastContext = createContext<ShowToast | null>(null)

/**
 * Avisos flotantes propios (design system v0.2 §7.9). **Sin Sonner**: Sonner crea un `<style>` al importarse y la CSP
 * `style-src 'self'` lo bloquea (ADR-004). El proveedor vive en el layout, así que un aviso lanzado desde el formulario
 * sigue visible tras volver al listado.
 *
 * CONTEXTO: `createContext` + `useContext` es la forma de React de compartir algo con todos los componentes de
 * debajo sin pasarlo por props en cada nivel. Analogía: un bean singleton que cualquiera puede inyectar.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const nextId = useRef(1)

  const dismiss = useCallback((id: number) => setToasts((list) => list.filter((t) => t.id !== id)), [])
  const show = useCallback<ShowToast>((toast) => {
    const id = nextId.current++
    setToasts((list) => [...list, { ...toast, id }].slice(-MAX_TOASTS))
  }, [])

  return (
    <ToastContext.Provider value={show}>
      {children}
      {/*
        Región siempre presente: los lectores de pantalla solo anuncian cambios en regiones que ya existían.
        Móvil: abajo al centro, por encima de la barra inferior y del botón flotante «Nuevo». Desde 768 px: abajo a la
        derecha. `flex-col-reverse`: el más nuevo, arriba. `pointer-events-none`: el hueco entre avisos no tapa clics.
      */}
      <div
        aria-live="polite"
        className={cn(
          'pointer-events-none fixed inset-x-4 z-(--z-toast) mx-auto flex max-w-[340px] flex-col-reverse gap-2',
          'bottom-[calc(var(--layout-bottomnav-height)+5.5rem+env(safe-area-inset-bottom))]',
          'md:inset-x-auto md:end-4 md:bottom-4 md:mx-0 md:w-[22rem] md:max-w-none',
        )}
      >
        {toasts.map((t) => (
          <Toast key={t.id} toast={t} onClose={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

function Toast({ toast, onClose }: { toast: ToastItem; onClose: (id: number) => void }) {
  const { t } = useTranslation()
  const [paused, setPaused] = useState(false)
  const remaining = useRef(AUTO_CLOSE_MS)
  const danger = toast.variant === 'danger'
  const { id } = toast
  const StateIcon = danger ? CircleAlert : CircleCheck

  // Los de éxito se cierran solos a los 5 s; se pausan con el ratón o el foco encima. Los de error, nunca.
  useEffect(() => {
    if (danger || paused) return
    const start = Date.now()
    const timer = setTimeout(() => onClose(id), remaining.current)
    return () => {
      clearTimeout(timer)
      remaining.current -= Date.now() - start
    }
  }, [danger, paused, onClose, id])

  return (
    <div
      role={danger ? 'alert' : undefined}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={cn(
        'pointer-events-auto flex items-center gap-3 rounded-lg border border-solid border-border bg-popover py-2 ps-4 pe-2',
        'text-sm font-medium text-popover-foreground shadow-lg',
        // Entrada de 200 ms desde abajo (`starting:` = @starting-style de CSS); sin movimiento si se pide.
        'transition duration-(--duration-base) ease-(--easing-standard) starting:translate-y-2 starting:opacity-0',
        'motion-reduce:transition-none',
      )}
    >
      <StateIcon aria-hidden="true" className={cn('size-5 shrink-0', danger ? 'text-destructive' : 'text-success-fg')} />
      <span className="flex-1">{toast.text}</span>
      {toast.action && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            onClose(id)
            toast.action?.run()
          }}
        >
          {toast.action.label}
        </Button>
      )}
      <Button variant="ghost" size="icon-sm" aria-label={t('common.close')} onClick={() => onClose(id)}>
        <X aria-hidden="true" />
      </Button>
    </div>
  )
}

/** Lanza un aviso: `const toast = useToast(); toast({ text: '…' })`. */
export function useToast(): ShowToast {
  const show = useContext(ToastContext)
  if (!show) throw new Error('useToast must be used inside <ToastProvider>')
  return show
}
