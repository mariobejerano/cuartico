import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import type { ProductResponse } from '../../api/types'
import { SHOW_STOCK_BADGES } from './features'
import { productBadges } from './stockBadge'

/** Etiquetas de un producto: el estado («Activo» / «Inactivo», siempre) y, desde HU-04, las de stock. */
export function ProductBadges({ product }: { product: ProductResponse }) {
  const { t } = useTranslation()
  return (
    <span className="inline-flex flex-wrap gap-1">
      {productBadges(product, SHOW_STOCK_BADGES).map((b) => (
        <Badge key={b.labelKey} variant={b.variant}>
          {t(b.labelKey)}
        </Badge>
      ))}
    </span>
  )
}
