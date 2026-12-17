import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { CircleAlert, Info, Lock } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldDescription } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { categoriesApi } from '../../api/categories'
import { isApiError } from '../../api/errors'
import { PRODUCT_TYPES, type CategoryResponse } from '../../api/types'
import { ErrorAlert } from '../../components/ErrorAlert'
import { keepFocusOnPress } from '../../components/keepFocus'
import { messageForError, type UiMessage } from '../../components/errorMessage'
import { ErrorSummary, type ErrorSummaryItem } from '../../components/ErrorSummary'
import { FieldErrorText, msg, useFieldErrorText } from '../../components/fieldMessage'
import { ServerWakingNotice } from '../../components/ServerWakingNotice'
import { SubmitButton } from '../../components/SubmitButton'
import { OptionalHint } from '../../components/OptionalHint'
import {
  buildCategorySchema,
  effectiveParentId,
  nameConflictMessage,
  NAME_MAX,
  toCreateRequest,
  toFormValues,
  toUpdateRequest,
  type CategoryFormValues,
} from './categorySchema'
import { categoryKeys, useCreateCategory, useRefreshCategories, useRenameCategory } from './queries'
import {
  categoryName,
  categoryPath,
  findSimilar,
  parentOptions,
  rootOf,
  siblingsOf,
  upsertCategory,
  type CategoryIndex,
} from './tree'

type FormField = keyof CategoryFormValues
const FIELDS: readonly FormField[] = ['parentId', 'productType', 'name', 'nameEn']

interface CategoryDialogProps {
  index: CategoryIndex
  /** `null` = «Nueva categoría»; si no, «Renombrar» esa categoría. */
  editing: CategoryResponse | null
  /** Padre preseleccionado al venir de «Añadir subcategoría». */
  initialParentId: number | null
  onSaved: (saved: CategoryResponse, created: boolean) => void
  onClose: () => void
}

/**
 * Un solo diálogo para crear (raíz o subcategoría) y para renombrar (notas de UX §3).
 * Se MONTA al abrirse y se desmonta al cerrarse: así cada apertura empieza con el formulario limpio.
 *
 * TT-19, fase 5: `Dialog` de Base UI (pide datos → `role="dialog"`, design system §7.10) en vez del `<dialog>` nativo.
 * Base UI atrapa el foco y cierra con Escape; nosotros decidimos a dónde va el foco al abrir (`initialFocus`) y al
 * cerrar (`finalFocus`: el botón que lo abrió). Como el nativo, pulsar fuera no cierra (se perdería lo escrito).
 * Cerrar es en dos pasos: `open` pasa a `false` (Base UI devuelve el foco) y, al terminar, `onClose` lo desmonta.
 */
export function CategoryDialog({ index, editing, initialParentId, onSaved, onClose }: CategoryDialogProps) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language || 'es'
  const queryClient = useQueryClient()
  const refreshCategories = useRefreshCategories()
  const errorText = useFieldErrorText()
  const [open, setOpen] = useState(true)
  /** Botón que tenía el foco al abrir (el de la fila, «Nueva categoría» o el «⋯»), para devolvérselo al cerrar. */
  const returnTo = useRef<HTMLElement | null>(null)

  /** La categoría que se renombra, tal como la conoce el servidor (cambia al «Recargar categoría»). */
  const [current, setCurrent] = useState(editing)
  const [alert, setAlert] = useState<UiMessage | null>(null)
  const [versionConflict, setVersionConflict] = useState(false)

  const ctx = useMemo(() => ({ index, lang, editing: current }), [index, lang, current])
  const resolver = useMemo(() => zodResolver(buildCategorySchema(ctx)), [ctx])
  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    trigger,
    getValues,
    reset,
    control,
    formState: { errors, submitCount },
  } = useForm<CategoryFormValues>({
    resolver,
    defaultValues: toFormValues(editing, initialParentId),
    mode: 'onSubmit',
    reValidateMode: 'onSubmit',
    // El foco lo decide `onInvalid`: al resumen si lo hay (§7.16) o al primer campo con error si no (§7.2).
    shouldFocusError: false,
  })

  const create = useCreateCategory()
  const rename = useRenameCategory()
  const busy = create.isPending || rename.isPending

  // SELECTS DEPENDIENTES: el padre elegido decide si se pide el tipo o se muestra heredado, y contra qué hermanas
  // se comprueba el nombre.
  const rawParentId = useWatch({ control, name: 'parentId' })
  const name = useWatch({ control, name: 'name' })
  const parentId = effectiveParentId({ parentId: rawParentId }, ctx)
  const parent = parentId === null ? undefined : index.byId.get(parentId)
  const askType = !current && parentId === null
  const root = parent ? rootOf(index, parent) : current?.parentId === null ? current : undefined
  // Aviso NO bloqueante: «Lacteos» junto a «Lácteos» (la BD solo ignora mayúsculas, no tildes; CA-6).
  const similar = errors.name ? undefined : findSimilar(siblingsOf(index, parentId, current?.id), name)

  const handleError = (e: unknown, values: CategoryFormValues) => {
    if (isApiError(e) && e.kind === 'http') {
      const focus = { shouldFocus: true }
      switch (e.code) {
        case 'category.name_conflict':
          // Otro ADMIN la creó a la vez: mismo texto que la comprobación local, y el árbol se pone al día.
          void refreshCategories()
          return setError('name', { type: 'validate', message: nameConflictMessage(values.name.trim(), parentId, ctx) }, focus)
        case 'category.max_depth':
        case 'category.parent_inactive':
          // Solo por carrera (la UI no ofrece padres inválidos): error en «Categoría superior» y árbol al día.
          void refreshCategories()
          return setError('parentId', { type: 'validate', message: msg(`api.${e.code}`) }, focus)
        case 'category.type_required':
          return setError('productType', { type: 'server', message: e.detail ?? '' }, focus)
        case 'resource.version_conflict':
          return setVersionConflict(true)
        case 'validation.failed': {
          const fields = Object.entries(e.errors ?? {}).filter((entry): entry is [FormField, string] =>
            (FIELDS as readonly string[]).includes(entry[0]),
          )
          fields.forEach(([f, m], i) => setError(f, { type: 'server', message: m }, { shouldFocus: i === 0 }))
          if (fields.length > 0) return
        }
      }
    }
    setAlert(messageForError(e))
  }

  const onSubmit = (values: CategoryFormValues) => {
    if (busy) return // un doble clic no guarda dos veces
    setAlert(null)
    setVersionConflict(false)
    const done = (result: CategoryResponse) => {
      onSaved(result, !current)
      setOpen(false)
    }
    if (current) {
      rename.mutate(
        { id: current.id, body: toUpdateRequest(values, current.version) },
        { onSuccess: done, onError: (e) => handleError(e, values) },
      )
    } else {
      create.mutate(toCreateRequest(values), { onSuccess: done, onError: (e) => handleError(e, values) })
    }
  }
  const submit = handleSubmit(onSubmit, (invalid) => {
    if (askType) return // hay resumen: él toma el foco
    const first = FIELDS.find((f) => invalid[f])
    if (first) setFocus(first)
  })

  /** Tras un conflicto de versión: trae el nombre actual (lo escrito se pierde, como en productos). */
  const reload = async () => {
    if (!current) return
    try {
      const fresh = await categoriesApi.get(current.id)
      queryClient.setQueryData<CategoryResponse[]>(categoryKeys.list(), (old) => (old ? upsertCategory(old, fresh) : old))
      setCurrent(fresh)
      reset(toFormValues(fresh, fresh.parentId))
      setVersionConflict(false)
      setAlert(null)
    } catch (e) {
      setAlert(messageForError(e))
    }
  }

  const a11y = (field: FormField, help: boolean) => ({
    id: `cf-${field}`,
    'aria-invalid': errors[field] ? true : undefined,
    'aria-describedby':
      [help ? `cf-${field}-help` : '', errors[field] ? `cf-${field}-error` : '', field === 'name' && similar ? 'cf-name-warn' : '']
        .filter(Boolean)
        .join(' ') || undefined,
  })
  const summaryItems: ErrorSummaryItem[] = askType
    ? (['productType', 'name', 'nameEn'] as const).flatMap((f) => {
        const message = errors[f] ? errorText(errors[f]) : null
        return message ? [{ id: `cf-${f}`, message }] : []
      })
    : []
  const fieldError = (field: FormField) => <FieldErrorText id={`cf-${field}-error`} text={errorText(errors[field])} />
  const typeName = root ? t(`product_type.${root.productType}`) : ''

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && !busy) setOpen(false) // Escape no cierra mientras se guarda
      }}
      onOpenChangeComplete={(isOpen) => {
        if (!isOpen) onClose()
      }}
      disablePointerDismissal
    >
      <DialogContent
        initialFocus={() => {
          returnTo.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
          // Con «Añadir subcategoría» el padre ya está elegido: directo al nombre (2 toques + escribir).
          const first = !editing && initialParentId === null ? 'cf-parentId' : 'cf-name'
          return document.getElementById(first) ?? true
        }}
        finalFocus={() => {
          const target = returnTo.current
          return target?.isConnected ? target : (document.getElementById('main') ?? true)
        }}
      >
        <form onSubmit={submit} noValidate>
          {/* §7.2: con un solo campo que pueda fallar (renombrar) no hay resumen; con tipo (alta de raíz), sí. */}
          <ErrorSummary items={summaryItems} submitCount={submitCount} />
          <div className="grid gap-4 p-6">
            <DialogTitle className="[overflow-wrap:break-word]">
              {current ? t('categories.form_rename_title', { name: categoryName(current, lang) }) : t('categories.form_new_title')}
            </DialogTitle>

            <div className="grid gap-3 empty:hidden">
              <ServerWakingNotice />
              {versionConflict && (
                <Alert variant="danger">
                  <CircleAlert aria-hidden="true" />
                  <AlertTitle>{t('categories.version_conflict_title')}</AlertTitle>
                  <AlertDescription>
                    <p>{t('categories.version_conflict_body')}</p>
                    <Button variant="outline" size="sm" className="mt-1 justify-self-start" onClick={() => void reload()}>
                      {t('categories.reload')}
                    </Button>
                  </AlertDescription>
                </Alert>
              )}
              {alert && <ErrorAlert message={alert} onRetry={() => void submit()} />}
            </div>

            {!current && (
              <Field>
                <Label htmlFor="cf-parentId">{t('categories.parent')}</Label>
                <NativeSelect
                  {...a11y('parentId', true)}
                  {...register('parentId', {
                    // Al cambiar de padre cambian las hermanas: se vuelve a comprobar el nombre si ya hay uno.
                    onChange: () => {
                      if (getValues('name').trim()) void trigger('name')
                    },
                  })}
                >
                  <option value="">{t('categories.parent_none')}</option>
                  {parentOptions(index.all, lang).map((c) => (
                    <option key={c.id} value={String(c.id)}>
                      {categoryPath(c, lang)}
                    </option>
                  ))}
                </NativeSelect>
                <FieldDescription id="cf-parentId-help">{t('categories.parent_help')}</FieldDescription>
                {fieldError('parentId')}
              </Field>
            )}

            {askType ? (
              <Field>
                <Label htmlFor="cf-productType">
                  {t('categories.type')} <OptionalHint required />
                </Label>
                <FieldDescription id="cf-productType-help">{t('categories.type_help')}</FieldDescription>
                {fieldError('productType')}
                <NativeSelect {...a11y('productType', true)} {...register('productType')}>
                  <option value="">{t('categories.type_placeholder')}</option>
                  {PRODUCT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {t(`product_type.${type}`)}
                    </option>
                  ))}
                </NativeSelect>
              </Field>
            ) : (
              root && (
                // El tipo no se elige: se hereda de la raíz (CA-3) o, al renombrar, no se puede cambiar (CA-8).
                <p className="flex items-center gap-2 rounded-md border border-border bg-background p-3 text-sm">
                  <Lock aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
                  <span>
                    {root.id === current?.id
                      ? t('categories.type_tag', { type: typeName })
                      : t('categories.type_inherited', { type: typeName, root: categoryName(root, lang) })}
                  </span>
                </p>
              )
            )}

            <Field>
              <Label htmlFor="cf-name">
                {t('categories.name_es')} <OptionalHint required />
              </Label>
              {fieldError('name')}
              <Input autoComplete="off" maxLength={NAME_MAX} {...a11y('name', false)} {...register('name')} />
              {similar && (
                <p className="flex items-start gap-1 text-sm text-warning-fg" id="cf-name-warn">
                  <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                  <span>{t('categories.similar_warning', { name: similar.name })}</span>
                </p>
              )}
            </Field>

            <Field>
              <Label htmlFor="cf-nameEn">
                {t('categories.name_en')} <OptionalHint required={false} />
              </Label>
              <FieldDescription id="cf-nameEn-help">{t('categories.name_en_help')}</FieldDescription>
              {fieldError('nameEn')}
              <Input autoComplete="off" lang="en" maxLength={NAME_MAX} {...a11y('nameEn', true)} {...register('nameEn')} />
            </Field>

            {current && <p className="text-sm text-muted-foreground">{t('categories.rename_note')}</p>}
          </div>

          <DialogFooter>
            <Button variant="outline" {...keepFocusOnPress} onClick={() => setOpen(false)} disabled={busy}>
              {t('common.cancel')}
            </Button>
            <SubmitButton busy={busy}>
              {t(busy ? 'common.saving' : current ? 'categories.save_name' : 'categories.create')}
            </SubmitButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
