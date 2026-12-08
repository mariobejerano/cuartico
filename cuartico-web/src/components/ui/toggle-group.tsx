import { Toggle as TogglePrimitive } from '@base-ui/react/toggle'
import { ToggleGroup as ToggleGroupPrimitive } from '@base-ui/react/toggle-group'
import { cn } from '@/lib/utils'

/*
 * Filtro segmentado (shadcn/ui `ToggleGroup` sobre Base UI; design system v0.2 §7.7): «Activos · Inactivos · Todos».
 *
 *   <span id="st-l">Estado</span>
 *   <SegmentedControl aria-labelledby="st-l" value={status} onValueChange={setStatus}>
 *     <SegmentedItem value="active">Activos</SegmentedItem> …
 *   </SegmentedControl>
 *
 * Base UI pone `role="group"` en la pista y `aria-pressed` en cada opción, y mueve el foco con las flechas (foco
 * itinerante: con Tab se entra y se sale del grupo de una vez). Selección ÚNICA y siempre con una elegida: si se pulsa
 * la que ya está elegida, Base UI propondría "ninguna" y aquí se ignora.
 */

type WithClassName<P> = Omit<P, 'className'> & { className?: string }

function SegmentedControl<Value extends string>({
  className,
  value,
  onValueChange,
  ...props
}: WithClassName<Omit<ToggleGroupPrimitive.Props<Value>, 'value' | 'onValueChange' | 'multiple'>> & {
  value: Value
  onValueChange: (value: Value) => void
}) {
  return (
    <ToggleGroupPrimitive<Value>
      data-slot="segmented-control"
      value={[value]}
      onValueChange={(next) => {
        if (next.length > 0 && next[0] !== value) onValueChange(next[0])
      }}
      className={cn(
        // Pista `muted` con 3 px de margen; opciones de ancho igual. Móvil: ancho completo; escritorio: según el texto.
        'grid auto-cols-fr grid-flow-col rounded-md bg-muted p-[3px] md:inline-grid md:w-auto',
        className,
      )}
      {...props}
    />
  )
}

function SegmentedItem({ className, ...props }: WithClassName<TogglePrimitive.Props>) {
  return (
    <TogglePrimitive
      data-slot="segmented-item"
      className={cn(
        // 44 px por opción en móvil; en escritorio la pista entera mide `h-control` (opciones de 34 px).
        'min-h-11 cursor-pointer rounded-[calc(var(--radius-md)-3px)] border-0 bg-transparent px-3 md:min-h-[calc(var(--control-height)-6px)]',
        '[font-family:inherit] text-control font-medium whitespace-nowrap text-muted-foreground',
        'transition-colors duration-(--duration-fast) hover:text-foreground',
        'data-pressed:bg-card data-pressed:text-foreground data-pressed:shadow-xs',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        className,
      )}
      {...props}
    />
  )
}

export { SegmentedControl, SegmentedItem }
