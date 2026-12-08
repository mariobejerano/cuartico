import { Ellipsis } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { CategoryResponse } from '../../api/types'
import { ACTION_LABEL, byName, categoryName, nodeActions, type CategoryAction, type CategoryIndex } from './tree'

/**
 * «Desactivar» y «Activar» comparten `key`: React conserva EL MISMO botón y solo cambia su texto. Así, al activar
 * desde la fila (con «Mostrar inactivas»), el foco sigue en el botón, que ahora dice «Desactivar», en vez de caer en
 * <body> porque el botón pulsado se borró (Vera, PR #25). Es la "identidad de elemento" del tema 31.2.
 */
const TOGGLES: ReadonlySet<CategoryAction> = new Set(['activate', 'deactivate'])

export interface CategoryNodeProps {
  category: CategoryResponse
  index: CategoryIndex
  lang: string
  showInactive: boolean
  /** Escritorio: botones de texto en la fila. Móvil: un botón «⋯» que abre la hoja de acciones. */
  desktop: boolean
  /** Fila recién creada: se ilumina un instante. */
  highlightId: number | null
  onAction: (action: CategoryAction, category: CategoryResponse) => void
  onOpenSheet: (category: CategoryResponse, trigger: HTMLElement) => void
}

/**
 * Una categoría y, debajo, sus hijas. COMPONENTE RECURSIVO: para pintar las hijas se usa a sí mismo
 * (`<CategoryNode>` dentro de `<CategoryNode>`), igual que un método recursivo en Java recorre un árbol.
 * La recursión termina sola: una categoría sin hijas visibles no pinta la lista anidada (máximo 3 niveles, CA-4).
 *
 * Marcado: lista anidada `<ul>/<li>` con encabezados (`h2` la raíz, `h3` el resto), NO `role="tree"`
 * (notas de UX §2): el árbol es corto y siempre está desplegado, y el lector ya anuncia «lista, nivel 2».
 *
 * Aspecto (TT-19, fase 5; propuesta B): la raíz es la cabecera de su tarjeta (fondo arena `bg-background`, como la
 * cabecera de una tabla) y cada nivel se sangra con una guía vertical de 2 px (`border-s-2`) que dibuja la profundidad.
 */
export function CategoryNode(props: CategoryNodeProps) {
  const { category: c, index, lang, showInactive, desktop, highlightId, onAction, onOpenSheet } = props
  const { t } = useTranslation()
  const isRoot = c.parentId === null
  const Heading = isRoot ? 'h2' : 'h3'
  const name = categoryName(c, lang)
  const english = lang.startsWith('en')
  const children = index
    .children(c.id)
    .filter((k) => showInactive || k.active)
    .sort(byName(lang))

  return (
    <>
      <div
        data-slot="category-row"
        className={cn(
          'relative isolate flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3',
          'transition-colors duration-(--duration-fast)',
          isRoot ? 'bg-background' : 'border-0 border-t border-solid border-border hover:bg-muted/50',
          // Fila nueva: una capa `brand-subtle` (pseudo-elemento ::before, DETRÁS del texto gracias a `isolate` + `-z-10`)
          // que aparece de golpe y se apaga en 1 s al quitarse la marca. Va en una capa aparte para que el segundo de la
          // transición no ralentice también el hover de la fila (Lupa, PR #25).
          "before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:bg-brand-subtle before:content-['']",
          'before:opacity-0 before:transition-opacity before:duration-1000 motion-reduce:before:transition-none',
          c.id === highlightId && 'before:opacity-100',
        )}
      >
        <div className="min-w-0 flex-[1_1_12rem]">
          <Heading
            id={`cn-${c.id}`}
            className={cn(
              'flex flex-wrap items-center gap-2 leading-tight [overflow-wrap:break-word]',
              isRoot ? 'text-[1.0625rem] font-bold' : 'text-base font-semibold',
            )}
          >
            <span data-slot="category-name" className={cn('min-w-0', !c.active && 'text-muted-foreground')}>
              {name}
            </span>
            {/* «Tipo: Ropa» es información (brand, sin punto); «Inactiva» es un estado (neutral, con punto) — §7.6 */}
            {isRoot && <Badge variant="brand">{t('categories.type_tag', { type: t(`product_type.${c.productType}`) })}</Badge>}
            {!c.active && <Badge variant="neutral">{t('categories.badge_inactive')}</Badge>}
          </Heading>
          {/* Segunda línea: el nombre en el OTRO idioma, o el aviso de que falta el inglés (notas de UX §2) */}
          {c.nameEn ? (
            <p className="mt-0.5 text-sm text-muted-foreground [overflow-wrap:break-word]" lang={english ? 'es' : 'en'}>
              {t('categories.other_lang_name', { name: english ? c.name : c.nameEn })}
            </p>
          ) : (
            <p className="mt-0.5 text-sm text-muted-foreground italic">{t('categories.missing_other_lang')}</p>
          )}
        </div>
        {desktop ? (
          <div className="flex flex-wrap justify-end gap-1">
            {nodeActions(c).map((action) => (
              <Button key={TOGGLES.has(action) ? 'toggle' : action} variant="ghost" size="sm" className="text-primary" onClick={() => onAction(action, c)}>
                {/* El nombre oculto completa el botón para el lector: «Renombrar Granos». El espacio va FUERA del span. */}
                {t(ACTION_LABEL[action])} <span className="sr-only">{name}</span>
              </Button>
            ))}
          </div>
        ) : (
          <Button
            variant="outline"
            size="icon"
            aria-haspopup="dialog"
            aria-label={t('categories.actions_for', { name })}
            onClick={(e) => onOpenSheet(c, e.currentTarget)}
          >
            <Ellipsis aria-hidden="true" />
          </Button>
        )}
      </div>
      {children.length > 0 && (
        // Guía vertical = profundidad. Sin Preflight hasta la fase 6: hay que quitar margen, sangría y viñetas del <ul>.
        <ul className="m-0 ms-5 list-none border-0 border-s-2 border-solid border-border p-0 md:ms-8">
          {children.map((child) => (
            <li key={child.id}>
              <CategoryNode {...props} category={child} />
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
