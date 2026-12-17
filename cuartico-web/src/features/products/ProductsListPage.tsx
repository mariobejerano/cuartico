import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Ellipsis, PackageOpen, Pencil, Plus, Power, Search, SlidersHorizontal, X } from 'lucide-react'
import { useCallback, useEffect, useId, useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation, useSearchParams } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLinkItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { SegmentedControl, SegmentedItem } from '@/components/ui/segmented-control'
import { cn } from '@/lib/utils'
import { PRODUCT_TYPES, type PageResponse, type ProductResponse, type ProductType } from '../../api/types'
import { hasRole } from '../../auth/roles'
import { useCurrentUser } from '../../auth/useSession'
import { EmptyState } from '../../components/EmptyState'
import { LoadError } from '../../components/LoadError'
import { DESKTOP_QUERY, useMediaQuery } from '../../components/useMediaQuery'
import { useDocumentTitle } from '../../components/useDocumentTitle'
import { useCategories } from '../categories/queries'
import { categoryPath, filterOptions } from '../categories/tree'
import {
  hasFilters,
  parseListQuery,
  toApiParams,
  toSearchParams,
  type ListQuery,
  type StatusFilter,
} from './listQuery'
import type { ListReturnState } from './navigation'
import { MoneyValue } from './MoneyValue'
import { ProductBadges } from './ProductBadges'
import { useProductList } from './queries'
import { useProductFormat } from './useProductFormat'
import { useToggleActive } from './useToggleActive'

const SEARCH_DEBOUNCE_MS = 300
const STATUSES: StatusFilter[] = ['active', 'inactive', 'all']

/**
 * Estado del listado guardado en la URL (CA-26). La URL es la "fuente de verdad": recargar, compartir el enlace o
 * volver atrás reproduce la misma vista. Analogía: los `@RequestParam` de un GET, pero leídos en el navegador.
 */
function useListQuery() {
  const [params, setParams] = useSearchParams()
  const query = useMemo(() => parseListQuery(params), [params])
  const update = useCallback(
    (patch: Partial<ListQuery>, opts?: { replace?: boolean }) =>
      setParams(toSearchParams({ ...query, ...patch }), { replace: opts?.replace }),
    [query, setParams],
  )
  return [query, update] as const
}

/**
 * Listado de productos (HU-02 CA-17 a CA-22, CA-24, CA-26, CA-27; HU-15 CA-19, CA-27), con el aspecto de la
 * propuesta B (TT-19, fase 4; design system v0.2 §7.5–§7.8): tabla dentro de una tarjeta en escritorio, lista de
 * tarjetas en móvil, filtro de estado segmentado, badge «Activo» siempre visible y menú «⋯» por fila.
 */
export default function ProductsListPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language || 'es'
  useDocumentTitle('products.page_title')
  const location = useLocation()
  const isDesktop = useMediaQuery(DESKTOP_QUERY)
  const isAdmin = hasRole(useCurrentUser(), 'ADMIN')
  const [query, update] = useListQuery()
  const list = useProductList(toApiParams(query))
  const categories = useCategories()
  const { toggle, dialog } = useToggleActive()
  const returnState: ListReturnState = { listSearch: location.search }

  // ----- Búsqueda con espera de 300 ms (CA-26) -----
  const [text, setText] = useState(query.q)
  const [syncedQ, setSyncedQ] = useState(query.q)
  // Si la URL cambia por otra vía («Limpiar filtros», botón atrás), el campo se pone al día.
  // Se hace durante el render (patrón recomendado por React para "ajustar estado cuando cambia una prop").
  if (query.q !== syncedQ) {
    setSyncedQ(query.q)
    if (text.trim() !== query.q) setText(query.q)
  }
  useEffect(() => {
    const next = text.trim()
    if (next === query.q) return
    // `replace`: escribir no llena el historial (el botón «atrás» no recorre letra a letra).
    const timer = setTimeout(() => update({ q: next, page: 1 }, { replace: true }), SEARCH_DEBOUNCE_MS)
    return () => clearTimeout(timer) // si se sigue escribiendo, se cancela y se vuelve a esperar
  }, [text, query.q, update])

  // ----- Página fuera de rango (enlace viejo): a la última con datos (CA-20) -----
  const data = list.data
  const outOfRange = !!data && data.content.length === 0 && query.page > 1
  useEffect(() => {
    if (outOfRange) update({ page: Math.max(1, data.totalPages) }, { replace: true })
  }, [outOfRange, data, update])

  // ----- Categoría de la URL que no existe o no es del tipo elegido (enlace manipulado o viejo): se quita, en vez
  // de filtrar por algo que el selector no puede mostrar -----
  const unknownCat =
    !!query.cat &&
    !!categories.data &&
    !categories.data.some((c) => String(c.id) === query.cat && (!query.type || c.productType === query.type))
  useEffect(() => {
    if (unknownCat) update({ cat: '', page: 1 }, { replace: true })
  }, [unknownCat, update])

  const clearFilters = () => {
    setText('')
    update({ q: '', type: '', cat: '', status: 'active', page: 1 })
  }

  /**
   * SELECTS DEPENDIENTES: el Tipo acota las opciones de Categoría. Si la categoría elegida no es del tipo nuevo,
   * se quita (CA-27): si no, el filtro combinado daría siempre «sin resultados».
   */
  const changeType = (type: ProductType | '') => {
    const selected = categories.data?.find((c) => String(c.id) === query.cat)
    const keepCat = !type || !selected || selected.productType === type
    update({ type, cat: keepCat ? query.cat : '', page: 1 })
  }

  const goToPage = (page: number) => {
    update({ page })
    window.scrollTo?.(0, 0)
    // §7.5: el foco va al h1 (si quedara en «Siguiente», un lector de pantalla empezaría por el final).
    document.getElementById('products-title')?.focus({ preventScroll: true })
  }

  // Todas las categorías (las inactivas marcadas), acotadas por el tipo elegido y ordenadas por ruta (CA-27).
  const categoryOptions = useMemo(
    () =>
      filterOptions(categories.data ?? [], query.type, lang).map((c) => ({
        id: String(c.id),
        label: c.active ? categoryPath(c, lang) : t('products.category_inactive_suffix', { path: categoryPath(c, lang) }),
      })),
    [categories.data, query.type, lang, t],
  )

  const loading = list.isPending || outOfRange
  const ids = { q: useId(), type: useId(), cat: useId(), status: useId(), more: useId(), active: useId() }
  // D8 (§7.17): en móvil, tipo, categoría y estado se pliegan tras «Filtros (n)».
  const [filtersOpen, setFiltersOpen] = useState(false)
  const extraCount = (query.type ? 1 : 0) + (query.cat ? 1 : 0) + (query.status !== 'active' ? 1 : 0)
  const categoryLabel = categoryOptions.find((c) => String(c.id) === query.cat)?.label ?? ''
  const filtered = hasFilters(query)
  const range =
    data &&
    t('common.pagination', {
      from: data.page * data.size + 1,
      to: data.page * data.size + data.content.length,
      total: data.totalElements,
    })

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h1 id="products-title" tabIndex={-1} className="text-2xl leading-tight font-bold">{t('products.title')}</h1>
          {/* El total, a la vista (propuesta B). Para lectores de pantalla ya lo anuncia la región `status` de abajo. */}
          {data && !loading && !list.isError && (
            <span aria-hidden="true" className="rounded-full bg-muted px-2.5 text-sm font-medium text-muted-foreground">
              {t('products.results', { count: data.totalElements })}
            </span>
          )}
        </div>
        {isDesktop && (
          <Link className={buttonVariants()} to="/products/new" state={returnState}>
            <Plus aria-hidden="true" />
            {t('products.new')}
          </Link>
        )}
      </div>

      {/* Filtros: móvil en 2 columnas (búsqueda y estado a todo el ancho); 768–1023 en 3; desde 1024 en una fila. */}
      <form
        role="search"
        onSubmit={(e) => e.preventDefault()}
        className={cn(
          'grid grid-cols-2 gap-3',
          'md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:items-end',
          'lg:grid-cols-[minmax(10rem,2fr)_minmax(7rem,1fr)_minmax(9rem,1.3fr)_auto]',
        )}
      >
        <Field className="col-span-full lg:col-span-1">
          <Label htmlFor={ids.q}>{t('products.search_label')}</Label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id={ids.q}
              type="search"
              className="ps-9"
              autoComplete="off"
              enterKeyHint="search"
              maxLength={100}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </div>
        </Field>
        <Button
          type="button"
          variant="outline"
          className="col-span-full md:hidden"
          aria-expanded={filtersOpen}
          aria-controls={ids.more}
          aria-label={extraCount > 0 ? t('filters.button_aria', { count: extraCount }) : undefined}
          onClick={() => setFiltersOpen((open) => !open)}
        >
          <SlidersHorizontal aria-hidden="true" />
          {t('filters.button')}
          {extraCount > 0 && ` (${extraCount})`}
        </Button>
        <div id={ids.more} className={cn('contents', !filtersOpen && 'max-md:hidden')}>
        <Field>
          <Label htmlFor={ids.type}>{t('products.type')}</Label>
          <NativeSelect
            id={ids.type}
            value={query.type}
            onChange={(e) => changeType(e.target.value as ProductType | '')}
          >
            <option value="">{t('products.all_types')}</option>
            {PRODUCT_TYPES.map((type) => (
              <option key={type} value={type}>
                {t(`product_type.${type}`)}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field>
          <Label htmlFor={ids.cat}>{t('products.category')}</Label>
          <NativeSelect
            id={ids.cat}
            value={categoryOptions.some((c) => c.id === query.cat) ? query.cat : ''}
            onChange={(e) => update({ cat: e.target.value, page: 1 })}
          >
            <option value="">{t('products.all_categories')}</option>
            {categoryOptions.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field className="col-span-full md:col-span-1">
          {/* Etiqueta visible del grupo de radios (no es un <label>: el grupo se nombra con aria-labelledby) */}
          <span id={ids.status} className="text-sm leading-tight font-medium">
            {t('products.status')}
          </span>
          <SegmentedControl
            aria-labelledby={ids.status}
            value={query.status}
            onValueChange={(status) => update({ status, page: 1 })}
          >
            {STATUSES.map((s) => (
              <SegmentedItem key={s} value={s}>
                {t(`products.status_${s}`)}
              </SegmentedItem>
            ))}
          </SegmentedControl>
        </Field>
        </div>
      </form>

      {/* Chips de filtros activos (§7.17, A4): cada uno se quita con su «×»; «Limpiar filtros» al final. */}
      {filtered && (
        <div role="group" aria-labelledby={ids.active} className="flex flex-wrap items-center gap-2">
          <span id={ids.active} className="text-sm text-muted-foreground">
            {t('filters.active')}
          </span>
          {[
            query.q && { key: 'q', label: t('filters.chip_search', { q: query.q }), remove: () => { setText(''); update({ q: '', page: 1 }) } },
            query.type && { key: 'type', label: t('filters.chip_type', { type: t(`product_type.${query.type}`) }), remove: () => update({ type: '', page: 1 }) },
            query.cat && { key: 'cat', label: t('filters.chip_category', { name: categoryLabel }), remove: () => update({ cat: '', page: 1 }) },
            query.status !== 'active' && {
              key: 'status',
              label: t('filters.chip_status', { status: t(query.status === 'inactive' ? 'products.status_inactive' : 'products.status_all') }),
              remove: () => update({ status: 'active', page: 1 }),
            },
          ]
            .filter((c): c is { key: string; label: string; remove: () => void } => Boolean(c))
            .map((chip) => (
              <span key={chip.key} className="inline-flex items-center gap-1 rounded-full border border-border bg-muted py-1 ps-3 pe-1 text-sm">
                {chip.label}
                <button
                  type="button"
                  aria-label={t('filters.remove', { label: chip.label })}
                  onClick={chip.remove}
                  className="grid size-8 place-items-center rounded-full text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <X aria-hidden="true" className="size-3.5" />
                </button>
              </span>
            ))}
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            {t('common.clear_filters')}
          </Button>
        </div>
      )}

      {/* Anuncia el resultado a lectores de pantalla sin mover el foco */}
      <p className="sr-only" role="status">
        {list.isError
          ? t('products.load_error_title')
          : data && !loading
            ? t('products.results', { count: data.totalElements })
            : ''}
      </p>

      <div aria-busy={loading} className="grid gap-3">
        {loading ? (
          <ListSkeleton desktop={isDesktop} />
        ) : list.isError ? (
          <LoadError error={list.error} titleKey="products.load_error_title" onRetry={() => void list.refetch()} />
        ) : data && data.totalElements === 0 ? (
          filtered ? (
            <EmptyState
              icon={Search}
              title={query.q ? t('products.no_results_query', { q: query.q }) : t('products.no_results_filters')}
              action={
                <Button variant="outline" onClick={clearFilters}>
                  {t('common.clear_filters')}
                </Button>
              }
            >
              <p>{t('products.no_results_body')}</p>
            </EmptyState>
          ) : (
            <EmptyState
              icon={PackageOpen}
              title={t('products.empty_title')}
              action={
                <Link className={buttonVariants({ variant: 'outline' })} to="/products/new" state={returnState}>
                  <Plus aria-hidden="true" />
                  {t('products.new')}
                </Link>
              }
            >
              <p>{t('products.empty_body')}</p>
            </EmptyState>
          )
        ) : data ? (
          <>
            {filtered && (
              <div className="flex justify-end">
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  {t('common.clear_filters')}
                </Button>
              </div>
            )}
            {isDesktop ? (
              <ProductTable
                page={data}
                query={query}
                isAdmin={isAdmin}
                returnState={returnState}
                onToggle={toggle}
                onSort={() => update({ sort: query.sort === 'name,asc' ? 'name,desc' : 'name,asc', page: 1 })}
                footer={
                  <>
                    <span>{range}</span>
                    {data.totalPages > 1 && <Pager page={data.page + 1} pages={data.totalPages} onGo={goToPage} numbered />}
                  </>
                }
              />
            ) : (
              <>
                <ProductCards page={data} isAdmin={isAdmin} returnState={returnState} onToggle={toggle} />
                <p className="text-center text-sm text-muted-foreground">{range}</p>
                {data.totalPages > 1 && <Pager page={data.page + 1} pages={data.totalPages} onGo={goToPage} />}
              </>
            )}
          </>
        ) : null}
      </div>

      {!isDesktop && (
        // Botón flotante (móvil): la acción principal al alcance del pulgar, encima de la barra inferior.
        <Link
          className={cn(
            buttonVariants(),
            'fixed end-4 z-(--z-nav) h-14 rounded-full px-5 shadow-lg md:hidden',
            'bottom-[calc(var(--layout-bottomnav-height)+1rem+env(safe-area-inset-bottom))]',
          )}
          to="/products/new"
          state={returnState}
        >
          <Plus aria-hidden="true" />
          {t('products.new')}
        </Link>
      )}
      {dialog}
    </>
  )
}

interface RowsProps {
  page: PageResponse<ProductResponse>
  isAdmin: boolean
  returnState: ListReturnState
  onToggle: (p: ProductResponse) => void
}

/**
 * «SKU ARR-001» (o «Sin SKU»), o «8 variantes» si tiene tallas/colores (HU-16 CA-23), y la ruta de la categoría en el
 * idioma de la interfaz (HU-15 CA-27). El disponible de un producto con variantes ya llega sumado de la API (CA-15).
 */
function useRowText() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language || 'es'
  return {
    sku: (p: ProductResponse) =>
      p.hasVariants
        ? t('products.variant_count', { count: p.variantCount })
        : p.sku
          ? t('products.sku_inline', { sku: p.sku })
          : t('products.no_sku'),
    path: (p: ProductResponse) => categoryPath(p.category, lang),
  }
}

/**
 * Menú «⋯» de una fila (design system v0.2 §7.8), SOLO para ADMIN: «Editar» y «Desactivar» / «Activar» (CA-24).
 * «Desactivar» no va en rojo (es reversible) y pide confirmación; «Activar» actúa directo y avisa con un toast.
 * El botón se nombra con el producto («Acciones de «Arroz blanco»»): hay uno por fila.
 * OPERATOR no lo ve: su menú solo tendría «Editar», y un menú nunca tiene un solo ítem (v0.2.2, aprobado el
 * 2026-12-08). En su lugar: `EditLink` en la tabla y, en la tarjeta móvil, el «Editar» que ya estaba.
 */
function RowMenu({
  product,
  returnState,
  onToggle,
  triggerVariant,
}: Omit<RowsProps, 'page' | 'isAdmin'> & { product: ProductResponse; triggerVariant: 'ghost' | 'outline' }) {
  const { t } = useTranslation()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant={triggerVariant} size="icon-sm" aria-label={t('products.actions_for', { name: product.name })} />
        }
      >
        <Ellipsis aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLinkItem render={<Link to={`/products/${product.id}/edit`} state={returnState} />}>
          <Pencil aria-hidden="true" />
          {t('products.edit')}
        </DropdownMenuLinkItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => onToggle(product)}>
          <Power aria-hidden="true" />
          {t(product.active ? 'products.deactivate' : 'products.activate')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/**
 * «Editar» directo en la fila de escritorio para OPERATOR (§7.5, §7.8): enlace con aspecto de botón `ghost` `sm`, con
 * lápiz y el nombre del producto oculto a la vista («Editar Arroz blanco» para un lector de pantalla: hay uno por fila).
 * El espacio va FUERA del span oculto, como en la tarjeta móvil.
 */
function EditLink({ product, returnState }: { product: ProductResponse; returnState: ListReturnState }) {
  const { t } = useTranslation()
  return (
    <Link className={buttonVariants({ variant: 'ghost', size: 'sm' })} to={`/products/${product.id}/edit`} state={returnState}>
      <Pencil aria-hidden="true" />
      {t('products.edit')} <span className="sr-only">{product.name}</span>
    </Link>
  )
}

function ProductTable({
  page,
  query,
  onSort,
  footer,
  ...rest
}: RowsProps & { query: ListQuery; onSort: () => void; footer: ReactNode }) {
  const { t } = useTranslation()
  const fmt = useProductFormat()
  const text = useRowText()
  const asc = query.sort === 'name,asc'
  const SortIcon = asc ? ArrowUp : ArrowDown
  return (
    <Card className="gap-0 overflow-clip py-0 md:py-0">
      <Table>
        <TableCaption className="sr-only">
          {t('products.title')} · {t('common.page_of', { page: page.page + 1, pages: page.totalPages })}
        </TableCaption>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead scope="col" aria-sort={asc ? 'ascending' : 'descending'}>
              <button
                type="button"
                onClick={onSort}
                className={cn(
                  'inline-flex cursor-pointer items-center gap-1 rounded-sm bg-transparent',
                  'text-inherit hover:text-foreground',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                )}
              >
                {t('products.col_product')}
                <span className="sr-only">, {t('products.sort_by_name')}</span>
                <SortIcon aria-hidden="true" className="size-4" />
              </button>
            </TableHead>
            {/* Desde 1024 px la categoría tiene columna propia; por debajo va en la línea secundaria del nombre */}
            <TableHead scope="col" className="hidden lg:table-cell">
              {t('products.col_category')}
            </TableHead>
            <TableHead scope="col" className="text-end">
              {t('products.col_price')}
            </TableHead>
            <TableHead scope="col" className="text-end">
              {t('products.col_available')}
            </TableHead>
            <TableHead scope="col">{t('products.col_status')}</TableHead>
            <TableHead scope="col" className="w-px">
              <span className="sr-only">{t('products.col_actions')}</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {page.content.map((p) => (
            <TableRow key={p.id}>
              {/* `break-word` y no `anywhere`: en una tabla, `anywhere` deja que la columna encoja por debajo de una
                  palabra y la parte («Alimento/s», Vera en el #23); `break-word` solo parte lo que no cabe ni en su línea. */}
              <TableCell className="[overflow-wrap:break-word]">
                <Link
                  to={`/products/${p.id}/edit`}
                  state={rest.returnState}
                  className={cn(
                    'rounded-sm font-medium no-underline hover:underline',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                    p.active ? 'text-foreground' : 'text-muted-foreground',
                  )}
                >
                  {p.name}
                </Link>
                <div className="mt-0.5 text-[0.8125rem] text-muted-foreground">
                  {p.hasVariants ? <Badge variant="brand">{text.sku(p)}</Badge> : text.sku(p)}
                  <span className="lg:hidden"> · {text.path(p)}</span>
                </div>
              </TableCell>
              <TableCell className="hidden max-w-64 text-muted-foreground [overflow-wrap:break-word] lg:table-cell">
                {text.path(p)}
              </TableCell>
              <TableCell className="text-end whitespace-nowrap tabular-nums">
                <MoneyValue amount={p.salePrice} currency={p.salePriceCurrency} />
              </TableCell>
              <TableCell className="text-end whitespace-nowrap tabular-nums">
                {fmt.quantity(p.stock.available, p.unit)}
              </TableCell>
              <TableCell>
                <ProductBadges product={p} />
              </TableCell>
              <TableCell className="py-2 text-end">
                {rest.isAdmin ? (
                  <RowMenu product={p} triggerVariant="ghost" {...rest} />
                ) : (
                  <EditLink product={p} returnState={rest.returnState} />
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 text-sm text-muted-foreground">
        {footer}
      </div>
    </Card>
  )
}

/** En móvil: lista `<ul>` de tarjetas `<article>` con `<dl>` (semántica real, sin scroll lateral, CA-27). */
function ProductCards({ page, ...rest }: RowsProps) {
  const { t } = useTranslation()
  const fmt = useProductFormat()
  const text = useRowText()
  return (
    <ul className="grid gap-3" aria-label={t('products.title')}>
      {page.content.map((p) => (
        <li key={p.id}>
          <article
            aria-labelledby={`pc-${p.id}`}
            className="grid gap-2 rounded-xl border border-border bg-card p-4 text-card-foreground shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <h2
                id={`pc-${p.id}`}
                className={cn(
                  'text-base leading-tight font-semibold [overflow-wrap:anywhere]',
                  !p.active && 'text-muted-foreground',
                )}
              >
                {p.name}
              </h2>
              <ProductBadges product={p} />
            </div>
            <p className="text-[0.8125rem] text-muted-foreground [overflow-wrap:anywhere]">{`${text.sku(p)} · ${text.path(p)}`}</p>
            <dl className="grid grid-cols-2 gap-2 border-y border-border py-2">
              <div>
                <dt className="text-xs text-muted-foreground">{t('products.col_price')}</dt>
                <dd className="font-semibold tabular-nums">
                  <MoneyValue amount={p.salePrice} currency={p.salePriceCurrency} />
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">{t('products.col_available')}</dt>
                <dd className="font-semibold tabular-nums">{fmt.quantity(p.stock.available, p.unit)}</dd>
              </div>
            </dl>
            <div className="flex gap-2">
              {/* El espacio va FUERA del span oculto: el nombre accesible es «Editar Arroz blanco» en cualquier lector. */}
              <Link
                className={cn(buttonVariants({ variant: 'outline' }), 'flex-1')}
                to={`/products/${p.id}/edit`}
                state={rest.returnState}
              >
                {t('products.edit')} <span className="sr-only">{p.name}</span>
              </Link>
              {/* El «⋯» solo si tiene más de una acción (ADMIN): para OPERATOR repetiría el «Editar» de al lado. */}
              {rest.isAdmin && <RowMenu product={p} triggerVariant="outline" {...rest} />}
            </div>
          </article>
        </li>
      ))}
    </ul>
  )
}

/** Números de página con «…» (§7.5): primera, última y la vecina de la actual. */
function pageItems(current: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, k) => k + 1)
  const keep = [...new Set([1, total, current - 1, current, current + 1])].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b)
  return keep.flatMap((p, k) => (k > 0 && p - keep[k - 1] > 1 ? (['…', p] as const) : [p]))
}

/**
 * Paginación (§7.5, v0.3 A6). Escritorio: ‹ Anterior · números · Siguiente ›. Móvil: ‹ Página 1 de 3 › con botones de 44 px.
 */
function Pager({ page, pages, onGo, numbered = false }: { page: number; pages: number; onGo: (page: number) => void; numbered?: boolean }) {
  const { t } = useTranslation()
  const label = t('common.page_of', { page, pages })
  if (numbered) {
    return (
      <nav aria-label={t('common.pagination_label')} className="flex items-center justify-end gap-1">
        <Button variant="ghost" size="sm" disabled={page <= 1} onClick={() => onGo(page - 1)}>
          <ChevronLeft aria-hidden="true" />
          {t('common.previous')}
        </Button>
        {pageItems(page, pages).map((item, k) =>
          item === '…' ? (
            <span key={`gap-${k}`} aria-hidden="true" className="px-1 text-muted-foreground">
              …
            </span>
          ) : (
            <Button
              key={item}
              variant={item === page ? 'secondary' : 'ghost'}
              size="sm"
              className="min-w-8 tabular-nums"
              aria-label={t('common.page_n', { page: item })}
              aria-current={item === page ? 'page' : undefined}
              onClick={() => onGo(item)}
            >
              {item}
            </Button>
          ),
        )}
        <Button variant="ghost" size="sm" disabled={page >= pages} onClick={() => onGo(page + 1)}>
          {t('common.next')}
          <ChevronRight aria-hidden="true" />
        </Button>
      </nav>
    )
  }
  return (
    <nav aria-label={t('common.pagination_label')} className="flex items-center justify-between gap-2">
      <Button variant="outline" size="icon" className="size-11" disabled={page <= 1} aria-label={t('common.previous_page')} onClick={() => onGo(page - 1)}>
        <ChevronLeft aria-hidden="true" />
      </Button>
      <span className="text-sm whitespace-nowrap text-muted-foreground">{label}</span>
      <Button variant="outline" size="icon" className="size-11" disabled={page >= pages} aria-label={t('common.next_page')} onClick={() => onGo(page + 1)}>
        <ChevronRight aria-hidden="true" />
      </Button>
    </nav>
  )
}

/** Skeleton con forma de filas (escritorio) o de tarjetas (móvil). */
function ListSkeleton({ desktop }: { desktop: boolean }) {
  const { t } = useTranslation()
  return (
    <>
      {desktop ? (
        <Card aria-hidden="true" className="gap-0 py-0 md:py-0">
          <div className="p-4">
            <Skeleton className="w-[30%]" />
          </div>
          {Array.from({ length: 5 }, (_, i) => (
            <div
              key={i}
              className="grid grid-cols-[3fr_1fr_1fr_1fr] gap-6 border-t border-border p-4"
            >
              <Skeleton />
              <Skeleton />
              <Skeleton />
              <Skeleton />
            </div>
          ))}
        </Card>
      ) : (
        <div aria-hidden="true" className="grid gap-3">
          {Array.from({ length: 4 }, (_, i) => (
            <Card key={i} className="gap-3 px-4">
              <Skeleton className="w-[65%]" />
              <Skeleton className="w-[40%]" />
              <Skeleton className="w-[85%]" />
            </Card>
          ))}
        </div>
      )}
      <p className="sr-only">{t('common.loading')}</p>
    </>
  )
}
