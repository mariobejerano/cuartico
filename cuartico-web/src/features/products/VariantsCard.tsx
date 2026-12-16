import { Pencil, Plus, Power } from 'lucide-react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { isApiError } from '../../api/errors'
import type { ProductResponse, VariantResponse } from '../../api/types'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { useToast } from '../../components/toast'
import { useFocusAfterRender } from '../../components/useFocusAfterRender'
import { AddVariantsPanel } from './AddVariantsPanel'
import { SHOW_STOCK_BADGES } from './features'
import { useConvertVariants, useSetVariantActive } from './queries'
import { ReadOnlyNote, StockStats } from './StockStats'
import { stockBadge } from './stockBadge'
import { RACE_CODES, useErrorToast } from './useErrorToast'
import { useProductFormat } from './useProductFormat'
import { VariantEditRow } from './VariantEditRow'
import { variantName, variantsOf } from './variants'

interface VariantsCardProps {
  /** El producto tal como lo conoce el formulario (con su versión). */
  product: ProductResponse
  isAdmin: boolean
  /** ¿Hay cambios sin guardar en el formulario del producto? Convertir lo recargaría (CA-22). */
  formDirty: boolean
  /** Abrir «Añadir variantes» al montarse (justo después de convertir un simple, ux-notes §4). */
  openAddOnMount: boolean
  /**
   * Respuesta de una operación de VARIANTE: quien tiene el estado pone al día la lista SIN tocar la versión del
   * producto (`mergeVariantData`, CA-13b).
   */
  onVariantResult: (fromApi: ProductResponse) => void
  /** Conversión a simple hecha: el producto cambió de versión y el formulario se recarga. */
  onConverted: (fromApi: ProductResponse) => void
  /** Algo cambió por debajo (carrera): recargar todo el producto. */
  onStale: () => void
  /** Avisar de que hay que guardar antes (formulario con cambios). */
  onSaveFirst: () => void
}

/**
 * Tarjeta «Tallas y colores (N)» de un producto con variantes (CA-22, ux-notes products-v2 §4). Va FUERA del
 * formulario del producto: todo lo que se hace aquí se guarda al momento, con su propio botón.
 * Contiene: total agregado (CA-15), lista de variantes (lectura o edición en línea, una a la vez),
 * activar/desactivar con «Deshacer» (solo ADMIN, D-3), «Añadir variantes» y «Convertir en producto simple».
 */
export function VariantsCard(props: VariantsCardProps) {
  const { product, isAdmin, formDirty, openAddOnMount, onVariantResult, onConverted, onStale, onSaveFirst } = props
  const { t } = useTranslation()
  const toast = useToast()
  const showError = useErrorToast()
  const setActive = useSetVariantActive()
  const convert = useConvertVariants()
  const [editingId, setEditingId] = useState<number | null>(null)
  const [addOpen, setAddOpen] = useState(openAddOnMount)
  const [confirmSimple, setConfirmSimple] = useState(false)
  const focusAfter = useFocusAfterRender()
  const addButton = useRef<HTMLButtonElement>(null)

  const variants = variantsOf(product)
  const inactive = variants.filter((v) => !v.active).length
  const unitShort = t(`unit_short.${product.unit}`)
  const applyVariantResult = (fromApi: ProductResponse) => onVariantResult(fromApi)

  /** Errores de las acciones directas (activar/desactivar, convertir): carrera → recargar; resto → aviso rojo. */
  const onActionError = (e: unknown) => {
    showError(e)
    if (isApiError(e) && (e.code === 'variant.not_found' || (e.code && RACE_CODES.includes(e.code)))) onStale()
  }

  // ----- Activar / desactivar (solo ADMIN). Sin diálogo: es reversible y de alcance pequeño (D-3) -----
  const toggle = (v: VariantResponse) => {
    if (setActive.isPending) return
    setActive.mutate(
      { id: product.id, variantId: v.id, active: !v.active },
      {
        onSuccess: (saved) => {
          applyVariantResult(saved)
          const name = variantName(v)
          if (v.active) {
            toast({
              text: t('variants.deactivated', { name }),
              // «Deshacer» = volver a activarla (sin otro aviso).
              action: {
                label: t('common.undo'),
                run: () =>
                  setActive.mutate(
                    { id: product.id, variantId: v.id, active: true },
                    { onSuccess: applyVariantResult, onError: onActionError },
                  ),
              },
            })
          } else toast({ text: t('variants.activated', { name }) })
        },
        onError: onActionError,
      },
    )
  }

  // ----- Convertir en producto simple (CA-13): solo con una variante; pide guardar antes si hay cambios -----
  const askToSimple = () => (formDirty ? onSaveFirst() : setConfirmSimple(true))
  const toSimple = () =>
    convert.mutate(
      { id: product.id, enable: null },
      {
        onSuccess: (saved) => {
          setConfirmSimple(false)
          toast({ text: t('variants.disabled_done', { name: saved.name }) })
          onConverted(saved)
        },
        onError: (e) => {
          setConfirmSimple(false)
          onActionError(e)
        },
      },
    )

  const closeEdit = (id: number) => {
    setEditingId(null)
    // Al cerrar la fila en edición, el foco vuelve a su botón «Editar».
    focusAfter(() => document.getElementById(`v-${id}-edit`))
  }
  const closeAdd = () => {
    setAddOpen(false)
    addButton.current?.focus()
  }

  const single = variants.length === 1 ? variants[0] : null

  return (
    <Card>
      <CardHeader className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid gap-1">
          <CardTitle>{t('variants.title_count', { count: product.variantCount })}</CardTitle>
          <CardDescription>{t('variants.immediate_note')}</CardDescription>
        </div>
        <Button
          ref={addButton}
          variant="outline"
          className="w-full md:w-auto"
          aria-expanded={addOpen}
          aria-controls="add-variants-panel"
          onClick={() => (addOpen ? closeAdd() : setAddOpen(true))}
        >
          <Plus aria-hidden="true" />
          {t('variants.add')}
        </Button>
      </CardHeader>

      <CardContent className="grid gap-4">
        {addOpen && (
          <AddVariantsPanel
            product={product}
            unitShort={unitShort}
            onAdded={(saved, count) => {
              applyVariantResult(saved)
              toast({ text: t('variants.added', { count }) })
              closeAdd()
            }}
            onCancel={closeAdd}
            onStale={(e) => {
              closeAdd()
              onActionError(e)
            }}
          />
        )}

        {/* Total de todas las variantes, también las inactivas (CA-15): solo lectura */}
        <section aria-labelledby="variants-total" className="grid gap-3">
          <h3 className="sr-only" id="variants-total">
            {t('variants.total_title')}
          </h3>
          <StockStats product={product} />
          <ReadOnlyNote>{t('variants.total_note')}</ReadOnlyNote>
        </section>

        <div className="grid gap-2">
          <p className="text-sm text-muted-foreground">
            {t('variants.count', { count: variants.length })}
            {inactive > 0 && ` · ${t('variants.count_inactive', { count: inactive })}`}
          </p>
          <div>
            {/* Cabecera solo visual en escritorio: cada celda lleva su etiqueta para lectores de pantalla */}
            <div
              aria-hidden="true"
              className={cn(
                variantGrid(isAdmin),
                'hidden rounded-t-lg border border-b-0 border-border bg-muted px-4 py-2.5 text-sm font-medium text-muted-foreground xl:grid',
              )}
            >
              <span>{t('variants.col_variant')}</span>
              <span>{t('products.sku')}</span>
              <span className="text-end">{t('products.min_stock')}</span>
              <span className="text-end">{t('products.available')}</span>
              <span />
            </div>
            <ul
              aria-label={t('variants.section')}
              className="overflow-hidden rounded-lg border border-border xl:rounded-t-none"
            >
              {variants.map((v) => (
                <li key={v.id} className="border-t border-border first:border-t-0">
                  {editingId === v.id ? (
                    <VariantEditRow
                      product={product}
                      variant={v}
                      unitShort={unitShort}
                      onCancel={() => closeEdit(v.id)}
                      onSaved={(saved) => {
                        applyVariantResult(saved)
                        const after = variantsOf(saved).find((x) => x.id === v.id) ?? v
                        toast({ text: t('variants.saved', { name: variantName(after) }) })
                        closeEdit(v.id)
                      }}
                      onReloaded={applyVariantResult}
                      onStale={(e) => {
                        setEditingId(null)
                        onActionError(e)
                      }}
                    />
                  ) : (
                    <VariantReadRow
                      variant={v}
                      product={product}
                      isAdmin={isAdmin}
                      onEdit={() => setEditingId(v.id)}
                      onToggle={() => toggle(v)}
                    />
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {single && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <p className="text-sm text-muted-foreground">{t('variants.to_simple_hint')}</p>
            <Button variant="outline" className="w-full md:w-auto" onClick={askToSimple}>
              {t('variants.to_simple')}
            </Button>
          </div>
        )}
      </CardContent>

      <ConfirmDialog
        open={confirmSimple}
        title={t('variants.to_simple_title')}
        cancelLabel={t('common.cancel')}
        confirmLabel={t('variants.to_simple')}
        busy={convert.isPending}
        onCancel={() => setConfirmSimple(false)}
        onConfirm={toSimple}
      >
        {single && (
          <p>{t(single.active ? 'variants.to_simple_body' : 'variants.to_simple_body_inactive', { name: variantName(single) })}</p>
        )}
      </ConfirmDialog>
    </Card>
  )
}

/**
 * Columnas de la lista en escritorio (cabecera y filas, para que se alineen): Variante · SKU · Stock mínimo ·
 * Disponible · acciones. Las acciones miden fijo: con ADMIN son dos botones («Editar» y «Desactivar»).
 */
const variantGrid = (isAdmin: boolean) =>
  cn(
    'gap-x-3',
    isAdmin
      ? 'xl:grid-cols-[minmax(7rem,1.3fr)_minmax(7rem,1fr)_6.5rem_6.5rem_14rem]'
      : 'xl:grid-cols-[minmax(7rem,1.3fr)_minmax(7rem,1fr)_6.5rem_6.5rem_6.5rem]',
  )

/** Etiqueta de una celda: visible en móvil (tarjeta), solo para lectores en escritorio (allí está la cabecera). */
function CellLabel({ children }: { children: string }) {
  return <span className="text-muted-foreground xl:sr-only">{children} </span>
}

/**
 * Una variante en modo lectura. UNA SOLA MARCACIÓN para móvil y escritorio: hasta 1279 px es una mini-tarjeta (nombre y
 * disponible arriba, SKU y mínimo debajo, botones a la derecha); desde 1280 px (`xl:`), una fila alineada con la cabecera.
 * Lo decide la rejilla con `col-start` / `row-start` distintos por tamaño (CA-24: sin scroll lateral a 360 px).
 */
function VariantReadRow({
  variant: v,
  product,
  isAdmin,
  onEdit,
  onToggle,
}: {
  variant: VariantResponse
  product: ProductResponse
  isAdmin: boolean
  onEdit: () => void
  onToggle: () => void
}) {
  const { t } = useTranslation()
  const fmt = useProductFormat()
  const name = variantName(v)
  // Etiquetas de stock ocultas hasta HU-04 (como en HU-02); la de «Inactiva» siempre.
  const badge = SHOW_STOCK_BADGES && product.active ? stockBadge(v) : null
  const hidden = <span className="sr-only">{name}</span>
  return (
    <div
      className={cn(
        variantGrid(isAdmin),
        // La columna de la derecha no pasa del 40 %: con letra de 16 px (móvil) los dos botones no caben en una fila y se
        // apilan, en vez de estrujar el nombre de la variante (revisión de la fase 6 a 360 px).
        'grid grid-cols-[minmax(0,1fr)_minmax(auto,40%)] gap-y-0.5 px-4 py-3 text-sm xl:items-center xl:gap-y-0 xl:py-2 xl:hover:bg-muted/50',
      )}
    >
      <div className="col-start-1 row-start-1 flex flex-wrap items-center gap-2 text-[0.9375rem] font-semibold [overflow-wrap:anywhere]">
        <span className={cn(!v.active && 'text-muted-foreground')}>{name}</span>
        {!v.active && <Badge variant="neutral" dot={false}>{t('variants.badge_inactive')}</Badge>}
        {badge && <Badge variant={badge.variant}>{t(badge.labelKey)}</Badge>}
      </div>
      <div className="col-start-1 row-start-2 [overflow-wrap:anywhere] xl:col-start-2 xl:row-start-1">
        <CellLabel>{t('products.sku')}</CellLabel>
        <span className="font-mono">{v.sku ?? '—'}</span>
      </div>
      <div className="col-start-1 row-start-3 tabular-nums xl:col-start-3 xl:row-start-1 xl:text-end">
        <CellLabel>{t('products.min_stock')}</CellLabel>
        {fmt.quantity(v.minStock, product.unit)}
      </div>
      <div className="col-start-2 row-start-1 text-end tabular-nums xl:col-start-4">
        <span className="block text-xs text-muted-foreground xl:sr-only">{t('products.available')}</span>
        <strong className="font-semibold">{fmt.quantity(v.stock.available, product.unit)}</strong>
      </div>
      <div className="col-start-2 row-start-2 row-span-2 flex flex-wrap items-end justify-end gap-1 self-end xl:col-start-5 xl:row-start-1 xl:row-span-1 xl:self-center">
        {/* El espacio va FUERA del span oculto: nombre accesible «Editar M · Blanco» */}
        <Button variant="ghost" size="sm" id={`v-${v.id}-edit`} onClick={onEdit}>
          <Pencil aria-hidden="true" />
          {t('common.edit')} {hidden}
        </Button>
        {isAdmin && (
          <Button variant="ghost" size="sm" onClick={onToggle}>
            <Power aria-hidden="true" />
            {t(v.active ? 'products.deactivate' : 'products.activate')} {hidden}
          </Button>
        )}
      </div>
    </div>
  )
}
