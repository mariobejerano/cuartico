import type { ComponentProps, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

/*
 * Piezas pequeñas que repiten los formularios de productos y variantes (TT-19, fase 4). No son primitivas de shadcn
 * (`ui/`): son combinaciones con reglas de Cuartico (design system v0.2 §7.1 y §7.2).
 */

/** «(obligatorio)» / «(opcional)» tras la etiqueta, en `muted-foreground` y peso normal (§7.2). */
export function OptionalHint({ required }: { required: boolean }) {
  const { t } = useTranslation()
  return <span className="font-normal text-muted-foreground">{t(required ? 'common.required' : 'common.optional')}</span>
}

/**
 * Campo con sufijo visible a la derecha («kg», «meses»). El sufijo es decorativo (`aria-hidden`): la unidad ya la
 * dice la etiqueta o la ayuda. Acepta todo lo de un `<input>` (también el `register` de React Hook Form).
 */
export function SuffixInput({ suffix, className, ...props }: ComponentProps<'input'> & { suffix: ReactNode }) {
  return (
    <div className="relative">
      <Input className={cn('pe-18 tabular-nums', className)} {...props} />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-sm font-medium text-muted-foreground"
      >
        {suffix}
      </span>
    </div>
  )
}

/**
 * Fila de botones de un formulario (§7.1): en escritorio [Secundario] [Principal] a la derecha; en móvil a ancho
 * completo y la principal ARRIBA (`flex-col-reverse`: en el código va primero la secundaria, así el Tab sigue el
 * orden de lectura de escritorio).
 */
export function FormActions({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn('flex flex-col-reverse gap-3 *:w-full md:flex-row md:justify-end md:*:w-auto', className)}
      {...props}
    />
  )
}
