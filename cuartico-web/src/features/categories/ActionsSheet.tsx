import { Pencil, Plus, Power, X, type LucideIcon } from 'lucide-react'
import { useRef, type RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import type { CategoryResponse } from '../../api/types'
import { ACTION_LABEL, categoryName, categoryPath, MAX_DEPTH, nodeActions, type CategoryAction } from './tree'

const ACTION_ICON: Record<CategoryAction, LucideIcon> = { add: Plus, rename: Pencil, deactivate: Power, activate: Power }

/** Fila de la hoja: 48 px, icono + texto (design system §7.11, como la hoja «Cuenta»). */
const row = [
  'flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-md border-0 bg-transparent px-2 text-start',
  '[font-family:inherit] text-base text-foreground hover:bg-accent',
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
].join(' ')

interface ActionsSheetProps {
  /** La categoría de la hoja. Se conserva mientras la hoja se cierra (animación de salida). */
  category: CategoryResponse | undefined
  open: boolean
  lang: string
  onAction: (action: CategoryAction, category: CategoryResponse) => void
  onOpenChange: (open: boolean) => void
  /** El «⋯» que abrió la hoja: recibe el foco al cerrarla (también si se cerró con el ratón). */
  returnFocus: RefObject<HTMLElement | null>
}

/**
 * Hoja de acciones de una categoría (móvil, notas de UX §2): en 360 px no caben tres botones por fila con la sangría
 * de 3 niveles, así que la fila lleva un «⋯» y las acciones salen aquí, grandes y con su explicación.
 * Desde la fase 5 de TT-19 es el `Drawer` de Base UI (§7.11), como la hoja «Cuenta»: sale de abajo, se cierra con
 * «Cerrar», Escape, tocando el fondo o deslizando, y devuelve el foco al «⋯». Componente CONTROLADO (`open`).
 */
export function ActionsSheet({ category: c, open, lang, onAction, onOpenChange, returnFocus }: ActionsSheetProps) {
  const { t } = useTranslation()
  const firstAction = useRef<HTMLButtonElement>(null)
  /** Acción elegida: se ejecuta cuando la hoja TERMINA de cerrarse, para que el siguiente diálogo no se abra encima. */
  const chosen = useRef<CategoryAction | null>(null)

  const choose = (action: CategoryAction) => {
    chosen.current = action
    onOpenChange(false)
  }
  const afterChange = (isOpen: boolean) => {
    const action = chosen.current
    chosen.current = null
    if (!isOpen && action && c) onAction(action, c)
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} onOpenChangeComplete={afterChange}>
      {/*
        Foco explícito (Vera, PR #25): la hoja no tiene `DrawerTrigger` (la abre la página), y sin decírselo Base UI
        dejaba el foco en el «⋯» al abrirla con Intro, o en <body> al cerrarla con «Cerrar» por puntero.
        Al abrir: la primera acción. Al cerrar: el «⋯» que la abrió (o #main si ya no existe).
      */}
      <DrawerContent
        initialFocus={firstAction}
        finalFocus={() => {
          const target = returnFocus.current
          return target?.isConnected ? target : (document.getElementById('main') ?? true)
        }}
      >
        {c && (
          <>
            <DrawerHeader>
              <div className="min-w-0 py-2">
                <DrawerTitle className="[overflow-wrap:break-word]">{categoryName(c, lang)}</DrawerTitle>
                <p className="m-0 text-sm text-muted-foreground [overflow-wrap:break-word]">
                  {c.parentId === null
                    ? t('categories.type_tag', { type: t(`product_type.${c.productType}`) })
                    : categoryPath(c, lang)}
                </p>
              </div>
              <DrawerClose
                render={<Button variant="ghost" size="icon" className="size-11" aria-label={t('common.close')} />}
              >
                <X aria-hidden="true" className="size-5" />
              </DrawerClose>
            </DrawerHeader>
            <DrawerBody>
              <ul className="m-0 grid list-none gap-0.5 p-0">
                {nodeActions(c).map((action, i) => {
                  const Icon = ACTION_ICON[action]
                  return (
                    <li key={action}>
                      <button ref={i === 0 ? firstAction : undefined} type="button" className={row} onClick={() => choose(action)}>
                        <Icon aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
                        <span>{t(ACTION_LABEL[action])}</span>
                      </button>
                    </li>
                  )
                })}
                {/* En escritorio la ausencia de «Añadir subcategoría» se entiende por la sangría; aquí hay sitio para decirlo */}
                {c.active && c.depth >= MAX_DEPTH && (
                  <li className="px-2 pt-1 text-sm text-muted-foreground">{t('categories.max_level_note')}</li>
                )}
                {!c.active && c.depth < MAX_DEPTH && (
                  <li className="px-2 pt-1 text-sm text-muted-foreground">{t('categories.inactive_note')}</li>
                )}
              </ul>
            </DrawerBody>
          </>
        )}
      </DrawerContent>
    </Drawer>
  )
}
