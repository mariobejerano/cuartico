import { Lock } from 'lucide-react'
import type { ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import type { ProductResponse } from '../../api/types'
import { MoneyValue } from './MoneyValue'
import { useProductFormat } from './useProductFormat'

/**
 * Stock y costo de un producto en SOLO LECTURA (CA-7, CA-25; HU-16 CA-15 para el total de las variantes): físico,
 * reservado, disponible y costo promedio, como cuatro casillas `bg-muted` (2 columnas en móvil, 4 desde 768 px;
 * propuesta B). Texto, nunca inputs: así nadie intenta cambiarlo.
 * Lo comparten el formulario (producto simple) y la tarjeta de variantes (total de todas).
 */
export function StockStats({ product, ...props }: { product: ProductResponse } & ComponentProps<'dl'>) {
  const { t } = useTranslation()
  const fmt = useProductFormat()
  const stats = [
    { key: 'on_hand', value: fmt.quantity(product.stock.onHand, product.unit) },
    { key: 'reserved', value: fmt.quantity(product.stock.reserved, product.unit) },
    { key: 'available', value: fmt.quantity(product.stock.available, product.unit) },
    {
      key: 'avg_cost',
      value: <MoneyValue amount={product.stock.averageCost} currency={product.stock.costCurrency} />,
    },
  ]
  return (
    <dl className="m-0 grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3" {...props}>
      {stats.map((s) => (
        <div key={s.key} className="rounded-md border border-solid border-border bg-muted p-3">
          <dt className="text-[0.8125rem] text-muted-foreground">{t(`products.${s.key}`)}</dt>
          <dd className="m-0 mt-0.5 text-lg font-semibold tabular-nums">{s.value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Nota con candado bajo los datos de solo lectura («Se actualiza con las compras y ventas»). */
export function ReadOnlyNote({ children }: { children: string }) {
  return (
    <p className="flex items-start gap-2 text-sm text-muted-foreground">
      <Lock aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </p>
  )
}
