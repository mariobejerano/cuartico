import { X } from 'lucide-react'
import { useRef } from 'react'
import type { UseFormRegisterReturn } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { FieldErrorText } from '../../components/fieldMessage'
import { useFocusAfterRender } from '../../components/useFocusAfterRender'
import { SuffixInput } from './formParts'
import { variantName, type VariantOptions } from './variants'

type RowField = 'sku' | 'minStock' | 'options'

interface DraftVariantListProps {
  /** Prefijo de los `id` («draft», «staged»). */
  idPrefix: string
  /** Las filas: `key` (estable, para los `id`), `fieldId` (la clave de React que da `useFieldArray`) y sus opciones. */
  rows: readonly (VariantOptions & { key: string; fieldId: string })[]
  /** Nombre accesible de la lista («8 variantes», «3 variantes por guardar»). */
  label: string
  unitShort: string
  /** Conecta cada input con React Hook Form (`register('variants.2.sku')`). */
  registerField: (index: number, field: 'sku' | 'minStock') => UseFormRegisterReturn
  /** Texto del error de un campo de la fila, ya traducido (o `null`). `options` = error de talla/color de la fila. */
  errorOf: (index: number, field: RowField) => string | null
  onRemove: (index: number) => void
  /** Adónde va el foco si se quita la última fila (el campo «Tallas» del generador). */
  focusWhenEmpty: () => void
}

/**
 * Lista de variantes «por guardar» (alta del producto y «Añadir variantes», CA-21/CA-22).
 * COMPONENTE DE PRESENTACIÓN: no sabe de qué formulario son las filas; recibe funciones para conectar los campos
 * (`registerField`) y leer sus errores (`errorOf`). Así lo reutilizan dos formularios distintos.
 *
 * Una sola marcación para móvil y escritorio (`<ul>` de filas; la rejilla de Tailwind las pinta como tarjetas en móvil
 * y como filas alineadas con la cabecera desde 768 px):
 * sin scroll lateral a 360 px (CA-24) y sin inputs duplicados. Cada campo se nombra con su fila («M · Blanco SKU»).
 */
export function DraftVariantList({ idPrefix, rows, label, unitShort, registerField, errorOf, onRemove, focusWhenEmpty }: DraftVariantListProps) {
  const { t } = useTranslation()
  const listRef = useRef<HTMLUListElement>(null)
  const focusAfter = useFocusAfterRender()

  /** Tras quitar una fila, su botón ya no existe: el foco pasa al «quitar» de la siguiente (o al generador). */
  const removeAt = (index: number) => {
    onRemove(index)
    focusAfter(() => {
      const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>('[data-remove]') ?? []
      const next = buttons[Math.min(index, buttons.length - 1)]
      if (next) return next
      focusWhenEmpty()
      return null
    })
  }

  if (rows.length === 0) return null
  return (
    <div>
      {/* Cabecera solo visual en escritorio: cada campo se nombra con su fila («M · Blanco SKU») */}
      <div
        aria-hidden="true"
        className={cn(
          draftGrid,
          'hidden rounded-t-lg border border-b-0 border-solid border-border bg-muted px-3 py-2 text-sm font-medium text-muted-foreground md:grid',
        )}
      >
        <span>{t('variants.col_variant')}</span>
        <span>{t('products.sku')}</span>
        <span>{t('products.min_stock')}</span>
        <span />
      </div>
      <ul
        ref={listRef}
        aria-label={label}
        className="m-0 grid list-none gap-3 p-0 md:gap-0 md:overflow-hidden md:rounded-b-lg md:border md:border-solid md:border-border"
      >
        {rows.map((row, i) => {
          const id = `${idPrefix}-${row.key}`
          const name = variantName(row)
          const skuError = errorOf(i, 'sku')
          const minError = errorOf(i, 'minStock')
          const optionsError = errorOf(i, 'options')
          return (
            <li
              key={row.fieldId}
              className={cn(
                draftGrid,
                'grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-start gap-y-2 rounded-md border border-solid border-border bg-card p-3',
                'md:rounded-none md:border-0 md:border-t md:py-2 md:first:border-t-0',
              )}
            >
              <div className="col-span-2 col-start-1 row-start-1 flex min-h-11 flex-col justify-center gap-1 font-semibold [overflow-wrap:anywhere] md:col-span-1 md:min-h-10">
                {/* Solo el nombre da nombre a los campos («M · Blanco SKU»); el error va aparte */}
                <span id={`${id}-t`}>{name}</span>
                <FieldErrorText id={`${id}-options-error`} text={optionsError} />
              </div>
              <Field className="col-start-1 row-start-2 md:col-start-2 md:row-start-1">
                <Label className="md:sr-only" id={`${id}-sku-l`} htmlFor={`${id}-sku`}>
                  {t('products.sku')}
                </Label>
                <Input
                  className="font-mono"
                  id={`${id}-sku`}
                  maxLength={50}
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  aria-labelledby={`${id}-t ${id}-sku-l`}
                  aria-invalid={skuError ? true : undefined}
                  aria-describedby={skuError ? `${id}-sku-error` : undefined}
                  {...registerField(i, 'sku')}
                />
                <FieldErrorText id={`${id}-sku-error`} text={skuError} />
              </Field>
              <Field className="col-span-2 col-start-2 row-start-2 md:col-span-1 md:col-start-3 md:row-start-1">
                <Label className="md:sr-only" id={`${id}-min-l`} htmlFor={`${id}-min`}>
                  {t('products.min_stock')}
                </Label>
                <SuffixInput
                  suffix={unitShort}
                  id={`${id}-min`}
                  inputMode="decimal"
                  autoComplete="off"
                  aria-labelledby={`${id}-t ${id}-min-l`}
                  aria-invalid={minError ? true : undefined}
                  aria-describedby={minError ? `${id}-min-error` : undefined}
                  {...registerField(i, 'minStock')}
                />
                <FieldErrorText id={`${id}-min-error`} text={minError} />
              </Field>
              <Button
                variant="ghost"
                size="icon"
                className="col-start-3 row-start-1 md:col-start-4"
                data-remove=""
                aria-label={t('variants.remove', { name })}
                onClick={() => removeAt(i)}
              >
                <X aria-hidden="true" />
              </Button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/** Columnas en escritorio (cabecera y filas, para que se alineen): Variante · SKU · Stock mínimo · quitar. */
const draftGrid = 'gap-x-3 md:grid-cols-[minmax(8rem,1.2fr)_minmax(9rem,1.4fr)_10rem_2.75rem]'
