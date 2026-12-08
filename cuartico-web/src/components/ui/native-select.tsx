import { ChevronDown } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'
import { inputClass } from './input'

/*
 * Selector NATIVO con el aspecto del input (shadcn/ui `NativeSelect`; design system v0.2 §7.3).
 * Por qué nativo y no el Select de Base UI: en móvil abre el selector del sistema, es accesible sin más y no pesa.
 * La flecha es un icono encima (sin `background-image`), con `pointer-events-none` para que el clic llegue al select.
 *
 * Funciona con React Hook Form igual que un `<select>`: `<NativeSelect {...register('unit')}>` (en React 19 `ref` es
 * una prop más y llega al `<select>`). `className` va al `<select>`; `wrapperClassName`, a la caja que lo envuelve.
 */
function NativeSelect({ className, wrapperClassName, ...props }: ComponentProps<'select'> & { wrapperClassName?: string }) {
  return (
    <div data-slot="native-select-wrapper" className={cn('relative w-full min-w-0', wrapperClassName)}>
      <select
        data-slot="native-select"
        className={cn(inputClass, 'cursor-pointer appearance-none pe-9 disabled:cursor-not-allowed', className)}
        {...props}
      />
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  )
}

export { NativeSelect }
