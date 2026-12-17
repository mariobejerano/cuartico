import type { ErrorSummaryItem } from '@/components/ErrorSummary'

type RowField = 'options' | 'sku' | 'minStock'

/**
 * Entradas del resumen de errores (§7.16) para las filas de `DraftVariantList`, en el orden de la página:
 * fila a fila, «tallas/colores» → SKU → stock mínimo. El error de opciones no tiene campo propio: su enlace va al SKU
 * de la fila, que es lo primero que se puede tocar en ella.
 */
export function draftSummaryItems(
  idPrefix: string,
  rows: readonly { key: string }[],
  errorOf: (index: number, field: RowField) => string | null,
): ErrorSummaryItem[] {
  return rows.flatMap((row, i) => {
    const id = `${idPrefix}-${row.key}`
    const target: Record<RowField, string> = { options: `${id}-sku`, sku: `${id}-sku`, minStock: `${id}-min` }
    return (['options', 'sku', 'minStock'] as const).flatMap((field) => {
      const message = errorOf(i, field)
      return message ? [{ id: target[field], message, key: `${id}-${field}` }] : []
    })
  })
}
