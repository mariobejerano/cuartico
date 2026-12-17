import { CircleAlert } from 'lucide-react'
import { useEffect, useId, useRef, type MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'

export type ErrorSummaryItem = {
  /** `id` del campo (o del primer control del grupo): el enlace lleva el foco ahí. */
  id: string
  /** Mensaje ya traducido: el mismo texto que se ve junto al campo. */
  message: string
  /** Clave única si dos errores llevan al mismo campo (por defecto, `id`). */
  key?: string
}

/**
 * Resumen de errores de un formulario (design system v0.3 §7.16, decisión D1).
 * Se muestra solo tras un envío con errores (quien lo usa decide con `items`). Recibe el foco al aparecer
 * (una vez por envío) y pone «Error:» delante del título del documento mientras está visible.
 */
export function ErrorSummary({ items, submitCount }: { items: ErrorSummaryItem[]; submitCount: number }) {
  const { t } = useTranslation()
  const ref = useRef<HTMLDivElement>(null)
  const focusedFor = useRef(0)
  const titleId = useId()
  const prefix = t('form.error_title_prefix')
  const count = items.length

  // Foco: solo cuando llega un envío nuevo, no al corregir un error y volver a enviar sin tocar el resumen.
  useEffect(() => {
    if (count > 0 && submitCount !== focusedFor.current) {
      focusedFor.current = submitCount
      ref.current?.focus()
    }
  }, [count, submitCount])

  // document.title: «Error: Nuevo producto · Cuartico» mientras haya errores; se restaura al desaparecer.
  useEffect(() => {
    if (count === 0) return
    const previous = document.title
    if (!previous.startsWith(prefix)) document.title = `${prefix} ${previous}`
    return () => {
      document.title = previous
    }
  }, [count, prefix])

  if (count === 0) return null

  const goTo = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    const target = document.getElementById(id)
    if (!target) return
    // Centrado en la vista (el `scroll-padding` de §5.1 evita las barras fijas) y luego el foco, sin otro salto.
    target.scrollIntoView?.({ block: 'center' })
    target.focus({ preventScroll: true })
  }

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="alert"
      aria-labelledby={titleId}
      className="grid gap-2 rounded-lg border-2 border-destructive bg-card px-5 py-4 outline-none focus-visible:outline-[3px] focus-visible:outline-ring focus-visible:outline-offset-2"
    >
      <h2 id={titleId} className="flex items-center gap-2 text-[17px] leading-snug font-bold">
        <CircleAlert aria-hidden="true" className="size-5 shrink-0 text-destructive" />
        {t('form.error_summary', { count })}
      </h2>
      <p className="text-sm text-muted-foreground">{t('form.error_summary_help')}</p>
      <ul className="list-disc ps-5">
        {items.map((item) => (
          <li key={item.key ?? item.id}>
            <a
              href={`#${item.id}`}
              onClick={goTo(item.id)}
              className="font-medium text-destructive underline underline-offset-2"
            >
              {item.message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
