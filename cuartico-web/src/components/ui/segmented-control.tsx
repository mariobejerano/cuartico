import { Radio as RadioPrimitive } from '@base-ui/react/radio'
import { RadioGroup as RadioGroupPrimitive } from '@base-ui/react/radio-group'
import { useState } from 'react'
import { cn } from '@/lib/utils'

/*
 * Filtro segmentado (design system v0.2.2 §7.7): «Activos · Inactivos · Todos».
 *
 *   <span id="st-l">Estado</span>
 *   <SegmentedControl aria-labelledby="st-l" value={status} onValueChange={setStatus}>
 *     <SegmentedItem value="active">Activos</SegmentedItem> …
 *   </SegmentedControl>
 *
 * Desde la fase 6 de TT-19 es un GRUPO DE RADIOS (Base UI RadioGroup + Radio), no botones con `aria-pressed`
 * (aprobado por la supervisión el 2026-12-08). Por qué: siempre hay exactamente una opción elegida y no se puede
 * "despulsar"; eso, en WAI-ARIA, es un `radiogroup`. El lector dice «Activos, botón de opción, marcado, 1 de 3».
 *
 * Base UI pone `role="radiogroup"` en la pista y `role="radio"` + `aria-checked` en cada opción (más un
 * `<input type="radio">` oculto al lado, para formularios). Teclado de radios: Tab entra en la opción marcada y las
 * flechas mueven Y ELIGEN. El aspecto es el del control segmentado de la fase 4: sin círculos; la opción marcada
 * (`data-checked`) es la "pastilla" blanca.
 */

type WithClassName<P> = Omit<P, 'className'> & { className?: string }

function SegmentedControl<Value extends string>({
  className,
  value,
  onValueChange,
  ...props
}: WithClassName<Omit<RadioGroupPrimitive.Props<Value>, 'value' | 'onValueChange' | 'defaultValue'>> & {
  value: Value
  onValueChange: (value: Value) => void
}) {
  // Copia local del valor, puesta al día al instante. Por qué (revisión de la fase 6 en el navegador): quien usa el
  // filtro guarda el valor en la URL, y la navegación llega un poco después. Con dos flechas seguidas (→ y ←), la
  // segunda llegaba cuando Base UI aún veía marcada la opción de partida, así que no avisaba y la vuelta se perdía.
  // Si el valor de fuera cambia (atrás, «Limpiar filtros»), manda el de fuera: se ajusta durante el render, el patrón
  // que recomienda React para "estado que sigue a una prop".
  const [current, setCurrent] = useState(value)
  const [synced, setSynced] = useState(value)
  if (value !== synced) {
    setSynced(value)
    setCurrent(value)
  }

  return (
    <RadioGroupPrimitive<Value>
      data-slot="segmented-control"
      value={current}
      onValueChange={(next) => {
        setCurrent(next)
        onValueChange(next)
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

function SegmentedItem<Value extends string>({ className, ...props }: WithClassName<RadioPrimitive.Root.Props<Value>>) {
  return (
    <RadioPrimitive.Root<Value>
      data-slot="segmented-item"
      className={cn(
        // 44 px por opción en móvil; en escritorio la pista entera mide `h-control` (opciones de 34 px).
        // Es un <span>: `inline-flex` + centrado para que el texto quede en medio, como en el botón de antes.
        'inline-flex min-h-11 cursor-pointer items-center justify-center rounded-[calc(var(--radius-md)-3px)] px-3',
        'md:min-h-[calc(var(--control-height)-6px)]',
        'text-control font-medium whitespace-nowrap text-muted-foreground select-none',
        'transition-colors duration-(--duration-fast) hover:text-foreground',
        'data-checked:bg-card data-checked:text-foreground data-checked:shadow-xs',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        className,
      )}
      {...props}
    />
  )
}

export { SegmentedControl, SegmentedItem }
