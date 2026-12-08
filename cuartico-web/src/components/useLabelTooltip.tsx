/* eslint-disable react-refresh/only-export-components -- exporta un hook; el componente lazy es interno */
import { lazy, Suspense, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode, type RefObject } from 'react'
import type { TooltipSide } from './LabelTooltip'

const loadTooltip = () => import('./LabelTooltip')
const LabelTooltip = lazy(loadTooltip)

/** Como el `delay` del TooltipTrigger: con el ratón, el tooltip espera un poco para no parpadear al pasar por encima. */
const HOVER_DELAY_MS = 300

/**
 * Tooltip con la etiqueta de un botón o enlace de solo icono (design system v0.2 §7.12 y §7.13), SIN envolver el botón.
 *
 * Por qué no `<Tooltip><TooltipTrigger render={boton} /></Tooltip>`: si el tooltip se activa y desactiva (se descarga
 * aparte con `lazy`, o la ventana cruza los 768 px), envolver o desenvolver el botón cambia la forma del árbol y React
 * DESTRUYE el botón y crea otro: quien lo tenía enfocado con el teclado pierde el foco (hallazgo de Lupa, PR #19).
 * Aquí el botón es siempre el mismo elemento; el tooltip es un hermano que se coloca junto a él (`anchor`).
 *
 * Analogía Java: es un "servicio" reutilizable. Devuelve dos cosas: los `triggerProps` que el componente reparte sobre
 * su botón (`<Button {...triggerProps} />`: ref y manejadores de ratón, foco y Escape) y el `tooltip` que pinta al lado.
 *
 * - `enabled`: en móvil (sin hover) se pasa `false` y no se descarga nada.
 * - Se abre con el ratón encima (tras 300 ms) y con el foco; se cierra al salir, al perder el foco o con Escape.
 * - Nunca es la única forma de saber qué hace el botón: el botón lleva su `aria-label`; el tooltip lo repite a la vista.
 */
export function useLabelTooltip<T extends HTMLElement>(
  label: string,
  { enabled, side = 'top' }: { enabled: boolean; side?: TooltipSide },
): {
  triggerProps: {
    ref: RefObject<T | null>
    onPointerEnter: (e: PointerEvent<T>) => void
    onPointerLeave: () => void
    onFocus: () => void
    onBlur: () => void
    onKeyDown: (e: KeyboardEvent<T>) => void
  }
  tooltip: ReactNode
} {
  const ref = useRef<T>(null)
  const [open, setOpen] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  // Precarga: en cuanto hace falta tooltip (≥ 768 px), se descarga en segundo plano, antes del primer hover o foco.
  useEffect(() => {
    if (enabled) void loadTooltip()
  }, [enabled])
  useEffect(() => () => clearTimeout(timer.current), [])

  const hide = () => {
    clearTimeout(timer.current)
    setOpen(false)
  }

  return {
    triggerProps: {
      ref,
      onPointerEnter: (e) => {
        if (e.pointerType !== 'mouse') return // en pantallas táctiles no hay hover
        clearTimeout(timer.current)
        timer.current = setTimeout(() => setOpen(true), HOVER_DELAY_MS)
      },
      onPointerLeave: hide,
      onFocus: () => {
        clearTimeout(timer.current)
        setOpen(true)
      },
      onBlur: hide,
      onKeyDown: (e) => {
        if (e.key === 'Escape') hide()
      },
    },
    tooltip:
      enabled && open ? (
        <Suspense fallback={null}>
          <LabelTooltip anchor={ref} label={label} side={side} onClose={hide} />
        </Suspense>
      ) : null,
  }
}
