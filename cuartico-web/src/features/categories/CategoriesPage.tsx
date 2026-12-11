import { Plus } from 'lucide-react'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import type { CategoryResponse } from '../../api/types'
import { LoadError } from '../../components/LoadError'
import { useToast } from '../../components/toast'
import { DESKTOP_QUERY, useMediaQuery } from '../../components/useMediaQuery'
import { useDocumentTitle } from '../../components/useDocumentTitle'
import { ActionsSheet } from './ActionsSheet'
import { CategoryDialog } from './CategoryDialog'
import { CategoryNode } from './CategoryNode'
import { useCategories } from './queries'
import { byName, categoryName, indexCategories, type CategoryAction } from './tree'
import { useCategoryToggle } from './useCategoryToggle'

/** Qué diálogo de formulario está abierto: alta (con padre preseleccionado o no) o renombrar. */
type FormState = { editing: CategoryResponse | null; parentId: number | null }

const HIGHLIGHT_MS = 1_600

/**
 * Página «Categorías» (HU-15 CA-25, solo ADMIN: la ruta la protege `RequireRole`). Árbol siempre desplegado con una
 * tarjeta por categoría principal; inactivas ocultas salvo «Mostrar inactivas».
 * TT-19, fase 5: con el aspecto de la propuesta B sobre `components/ui/` (tarjetas, badges, `Drawer`, `Dialog`).
 */
export default function CategoriesPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language || 'es'
  useDocumentTitle('categories.page_title')
  const toast = useToast()
  const isDesktop = useMediaQuery(DESKTOP_QUERY)
  const categories = useCategories()
  // La API da una lista plana; el índice permite pedir «las hijas de X» sin recorrer la lista cada vez.
  const index = useMemo(() => indexCategories(categories.data ?? []), [categories.data])

  const [showInactive, setShowInactive] = useState(false)
  const [form, setForm] = useState<FormState | null>(null)
  // Hoja de acciones (móvil): abierta o no, y de qué categoría. El id se conserva al cerrar para que la hoja siga
  // teniendo contenido mientras se desliza hacia abajo.
  const [sheet, setSheet] = useState<{ id: number; open: boolean } | null>(null)
  /** El «⋯» que abrió la hoja: la hoja le devuelve el foco al cerrarse. Es un ref: cambiarlo no repinta nada. */
  const sheetTrigger = useRef<HTMLElement | null>(null)
  const [highlightId, setHighlightId] = useState<number | null>(null)
  const { toggle, dialogs } = useCategoryToggle(index)
  const checkId = useId()

  // La fila recién creada se ilumina un instante y luego vuelve a la normalidad.
  useEffect(() => {
    if (highlightId === null) return
    const timer = setTimeout(() => setHighlightId(null), HIGHLIGHT_MS)
    return () => clearTimeout(timer)
  }, [highlightId])

  const runAction = (action: CategoryAction, c: CategoryResponse) => {
    if (action === 'add') setForm({ editing: null, parentId: c.id })
    else if (action === 'rename') setForm({ editing: c, parentId: c.parentId })
    else toggle(c)
  }

  const onSaved = (saved: CategoryResponse, created: boolean) => {
    if (created) {
      setHighlightId(saved.id)
      toast({ text: t('categories.created', { name: categoryName(saved, lang) }) })
    } else toast({ text: t('categories.renamed') })
  }

  const openNew = () => setForm({ editing: null, parentId: null })
  const inactiveCount = index.all.filter((c) => !c.active).length
  const roots = index
    .children(null)
    .filter((c) => showInactive || c.active)
    .sort(byName(lang))
  const sheetCategory = sheet === null ? undefined : index.byId.get(sheet.id)

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl leading-tight font-bold">{t('categories.title')}</h1>
        {isDesktop && (
          <Button onClick={openNew}>
            <Plus aria-hidden="true" />
            {t('categories.new')}
          </Button>
        )}
      </div>
      <p className="max-w-176 text-muted-foreground">{t('categories.intro')}</p>

      {categories.data && (
        <div className="flex flex-wrap items-center gap-2">
          {/* Casilla nativa con el color de la marca (`accent-color`): accesible y sin JavaScript. Alto de 44 px. */}
          <label htmlFor={checkId} className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium">
            <input
              id={checkId}
              type="checkbox"
              className="m-0 size-5 cursor-pointer accent-primary"
              checked={showInactive}
              onChange={(e) => setShowInactive(e.target.checked)}
            />
            <span>{t('categories.show_inactive', { count: inactiveCount })}</span>
          </label>
        </div>
      )}

      <div aria-busy={categories.isPending} className="grid gap-3">
        {categories.isPending ? (
          <>
            <div className="grid gap-4" aria-hidden="true">
              {Array.from({ length: 3 }, (_, i) => (
                <Card key={i} className="gap-3 px-4">
                  <Skeleton className="w-[40%]" />
                  <Skeleton className="w-[65%]" />
                  <Skeleton className="w-[85%]" />
                </Card>
              ))}
            </div>
            <p className="sr-only">{t('common.loading')}</p>
          </>
        ) : categories.isError && !categories.data ? (
          <LoadError error={categories.error} titleKey="categories.load_error_title" onRetry={() => void categories.refetch()} />
        ) : (
          <ul className="m-0 grid list-none gap-4 p-0" aria-label={t('categories.title')}>
            {roots.map((root) => (
              // Cada categoría principal es una tarjeta (§7.4); `overflow-hidden` recorta el fondo de la cabecera
              <li
                key={root.id}
                className="overflow-hidden rounded-xl border border-solid border-border bg-card text-card-foreground shadow-sm"
              >
                <CategoryNode
                  category={root}
                  index={index}
                  lang={lang}
                  showInactive={showInactive}
                  desktop={isDesktop}
                  highlightId={highlightId}
                  onAction={runAction}
                  onOpenSheet={(c, trigger) => {
                    sheetTrigger.current = trigger
                    setSheet({ id: c.id, open: true })
                  }}
                />
              </li>
            ))}
          </ul>
        )}
      </div>

      {!isDesktop && (
        // Botón flotante (móvil): la acción principal al alcance del pulgar, encima de la barra inferior.
        <Button
          onClick={openNew}
          className={cn(
            'fixed end-4 z-(--z-nav) h-14 rounded-full px-5 shadow-lg md:hidden',
            'bottom-[calc(var(--layout-bottomnav-height)+1rem+env(safe-area-inset-bottom))]',
          )}
        >
          <Plus aria-hidden="true" />
          {t('categories.new')}
        </Button>
      )}

      {!isDesktop && (
        <ActionsSheet
          category={sheetCategory}
          open={!!sheet?.open && !!sheetCategory}
          lang={lang}
          onAction={runAction}
          onOpenChange={(open) => setSheet((s) => (s ? { ...s, open } : s))}
          returnFocus={sheetTrigger}
        />
      )}
      {form && (
        <CategoryDialog
          index={index}
          editing={form.editing}
          initialParentId={form.parentId}
          onSaved={onSaved}
          onClose={() => setForm(null)}
        />
      )}
      {dialogs}
    </>
  )
}
