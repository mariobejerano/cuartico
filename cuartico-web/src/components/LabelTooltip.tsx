import type { RefObject } from 'react'
import { Tooltip, TooltipContent } from '@/components/ui/tooltip'

export type TooltipSide = 'top' | 'right' | 'bottom' | 'left'

/**
 * La burbuja del tooltip, colocada junto a `anchor` (el botón o enlace que la muestra). Solo la parte visual:
 * cuándo se abre lo decide `useLabelTooltip`, que la monta y la desmonta.
 *
 * Se carga con `lazy()` y solo en ≥ 768 px: el Tooltip trae Floating UI (~20 KB gzip) y en el móvil, que no tiene
 * hover, no se usa. Así no pesa en la primera carga del login ni en móviles con red lenta.
 */
export default function LabelTooltip({
  anchor,
  label,
  side,
  onClose,
}: {
  anchor: RefObject<HTMLElement | null>
  label: string
  side: TooltipSide
  onClose: () => void
}) {
  return (
    // Abierto mientras está montado; si Base UI pide cerrarlo (Escape), avisamos a quien lo controla.
    <Tooltip open onOpenChange={(open) => !open && onClose()}>
      <TooltipContent anchor={anchor} side={side}>
        {label}
      </TooltipContent>
    </Tooltip>
  )
}
