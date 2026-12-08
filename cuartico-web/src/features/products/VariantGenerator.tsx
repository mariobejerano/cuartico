import { Toggle } from '@base-ui/react/toggle'
import { Check, Info, X } from 'lucide-react'
import { useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { useFocusAfterRender } from '../../components/useFocusAfterRender'
import { OptionalHint, SuffixInput } from './formParts'
import {
  addColors,
  addSizes,
  cleanPrefix,
  combinations,
  draftsFor,
  firstSimilarColor,
  SIZE_PRESETS,
  splitNew,
  type DraftVariant,
  type VariantOptions,
} from './variants'

const MIN_STOCK_RE = /^\d{1,9}([.,]\d{1,3})?$/

type Axis = 'size' | 'color'

interface VariantGeneratorProps {
  /** Prefijo de los `id` («gen-new», «gen-add»): hay un generador en el alta y otro en «Añadir variantes». */
  idPrefix: string
  /** Combinaciones que ya existen (en el producto o en la lista por guardar): se omiten (CA-8, CA-22). */
  existing: readonly VariantOptions[]
  /** SKU ya usados (para que el sugerido no choque: añade «-2»). */
  takenSkus: readonly string[]
  /** Abreviatura de la unidad («u») junto al mínimo. */
  unitShort: string
  /** Recibe las filas nuevas (solo las que faltan) con su SKU sugerido y el mínimo común. */
  onApply: (rows: DraftVariant[]) => void
}

/**
 * Generador talla × color (HU-16 CA-21, D-2; ux-notes products-v2 §4). Componente CONTROLADO por su propio estado:
 * las etiquetas elegidas, el prefijo y el mínimo viven aquí (no en el formulario del producto: no se envían).
 * Lo que sale hacia fuera es solo el resultado, con `onApply` (como un evento de dominio).
 *
 * Intro nunca envía el formulario que lo rodea: en el alta, el generador está DENTRO del `<form>` del producto.
 * El campo «Tallas» tiene el id `${idPrefix}-size` (`generatorSizeId` en variants.ts): así quien lo usa puede llevar el foco ahí.
 */
export function VariantGenerator({ idPrefix, existing, takenSkus, unitShort, onApply }: VariantGeneratorProps) {
  const { t } = useTranslation()
  const [sizes, setSizes] = useState<string[]>([])
  const [colors, setColors] = useState<string[]>([])
  const [text, setText] = useState<Record<Axis, string>>({ size: '', color: '' })
  const [prefix, setPrefix] = useState('')
  const [min, setMin] = useState('0')
  const focusAfter = useFocusAfterRender()
  const chipLists = { size: useRef<HTMLUListElement>(null), color: useRef<HTMLUListElement>(null) }
  const inputs = { size: useRef<HTMLInputElement>(null), color: useRef<HTMLInputElement>(null) }

  const add = (axis: Axis, value: string) =>
    axis === 'size' ? setSizes((list) => addSizes(list, value)) : setColors((list) => addColors(list, value))

  /** Intro añade lo escrito (y no envía el formulario de fuera). */
  const onKeyDown = (axis: Axis) => (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return
    e.preventDefault()
    add(axis, text[axis])
    setText((s) => ({ ...s, [axis]: '' }))
  }
  /** Al escribir una coma, lo anterior se convierte en etiqueta («S, M, » → S y M). */
  const onChange = (axis: Axis) => (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    if (!value.includes(',')) return setText((s) => ({ ...s, [axis]: value }))
    const parts = value.split(',')
    const rest = parts.pop() ?? ''
    add(axis, parts.join(','))
    setText((s) => ({ ...s, [axis]: rest }))
  }
  const onAddClick = (axis: Axis) => {
    add(axis, text[axis])
    setText((s) => ({ ...s, [axis]: '' }))
    inputs[axis].current?.focus()
  }
  const remove = (axis: Axis, index: number) => {
    const without = (list: string[]) => list.filter((_, i) => i !== index)
    if (axis === 'size') setSizes(without)
    else setColors(without)
    // Tras pintar, el «×» pulsado ya no existe: el foco pasa a la etiqueta siguiente o al campo (no se pierde).
    focusAfter(() => {
      const buttons = chipLists[axis].current?.querySelectorAll('button') ?? []
      return buttons[Math.min(index, buttons.length - 1)] ?? inputs[axis].current
    })
  }
  const togglePreset = (size: string) =>
    setSizes((list) => (list.includes(size) ? list.filter((s) => s !== size) : addSizes(list, size)))

  // Valores DERIVADOS (se recalculan en cada pintada, no son estado): combinaciones, nuevas, omitidas y el aviso de
  // tildes («Marron» junto a «Marrón», ya elegido o ya en el producto; no bloquea).
  const combos = combinations(sizes, colors)
  const { fresh, skipped } = splitNew(combos, existing)
  const similar = firstSimilarColor(colors, existing.map((o) => o.color))

  const apply = () => {
    const minStock = MIN_STOCK_RE.test(min.trim()) ? min.trim() : '0'
    onApply(draftsFor(fresh, { prefix, minStock, takenSkus }))
    setSizes([])
    setColors([])
  }

  const preview =
    combos.length === 0
      ? t('gen.preview_none')
      : [t('gen.preview', { count: fresh.length }), skipped > 0 ? t('gen.preview_skipped', { n: skipped }) : '']
          .filter(Boolean)
          .join(' ')

  const id = (s: string) => `${idPrefix}-${s}`
  const noSubmit = (e: KeyboardEvent<HTMLInputElement>) => e.key === 'Enter' && e.preventDefault()

  const chips = (axis: Axis, list: string[]) => (
    <ul
      className="m-0 flex list-none flex-wrap gap-1.5 p-0 empty:hidden"
      ref={chipLists[axis]}
      aria-label={t(axis === 'size' ? 'gen.chosen_sizes' : 'gen.chosen_colors')}
    >
      {list.map((v, i) => (
        <li
          key={v}
          className="inline-flex items-center gap-0.5 rounded-full border border-solid border-primary/25 bg-brand-subtle ps-2.5 text-sm font-medium text-brand-subtle-foreground"
        >
          {v}
          <button
            type="button"
            className={cn(
              'grid size-11 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0 text-current md:size-8',
              'hover:text-destructive focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring',
            )}
            aria-label={t(axis === 'size' ? 'gen.remove_size' : 'gen.remove_color', { v })}
            onClick={() => remove(axis, i)}
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </li>
      ))}
    </ul>
  )

  const tagField = (axis: Axis) => (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
      <Input
        ref={inputs[axis]}
        id={id(axis)}
        maxLength={60}
        autoComplete="off"
        autoCapitalize={axis === 'size' ? 'characters' : undefined}
        enterKeyHint="done"
        aria-describedby={id(`${axis}-help`)}
        value={text[axis]}
        onChange={onChange(axis)}
        onKeyDown={onKeyDown(axis)}
      />
      <Button variant="outline" onClick={() => onAddClick(axis)}>
        {t('gen.add')}
        <span className="sr-only"> {t(axis === 'size' ? 'gen.sizes' : 'gen.colors')}</span>
      </Button>
    </div>
  )

  return (
    // Borde discontinuo (propuesta B): es un "taller" dentro de la tarjeta, no otra tarjeta.
    <div className="grid gap-4 rounded-lg border border-dashed border-input p-4">
      <h3 className="text-[0.9375rem] leading-tight font-semibold">{t('gen.title')}</h3>
      <Field>
        <Label htmlFor={id('size')}>{t('gen.sizes')}</Label>
        {tagField('size')}
        <FieldDescription id={id('size-help')}>{t('gen.sizes_help')}</FieldDescription>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-labelledby={id('presets-label')}>
          <span className="me-1 text-sm text-muted-foreground" id={id('presets-label')}>
            {t('gen.presets')}
          </span>
          {SIZE_PRESETS.map((s) => (
            <Toggle
              key={s}
              pressed={sizes.includes(s)}
              onPressedChange={() => togglePreset(s)}
              className={cn(
                'inline-flex min-h-11 min-w-12 cursor-pointer items-center justify-center gap-1 rounded-full border border-solid border-border bg-card px-3 md:min-h-9',
                '[font-family:inherit] text-sm font-medium text-foreground hover:bg-accent',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                // Elegida: color de marca Y una marca ✓ (el estado no va solo en el color)
                'data-pressed:border-primary data-pressed:bg-brand-subtle data-pressed:text-brand-subtle-foreground',
              )}
            >
              {sizes.includes(s) && <Check aria-hidden="true" className="size-3.5" />}
              {s}
            </Toggle>
          ))}
        </div>
        {chips('size', sizes)}
      </Field>

      <Field>
        <Label htmlFor={id('color')}>{t('gen.colors')}</Label>
        {tagField('color')}
        <FieldDescription id={id('color-help')}>{t('gen.colors_help')}</FieldDescription>
        {chips('color', colors)}
        <div role="status">
          {similar && (
            <Alert variant="warning" role="none" className="py-2">
              <Info aria-hidden="true" />
              <AlertDescription>{t('variant.similar_color', similar)}</AlertDescription>
            </Alert>
          )}
        </div>
      </Field>

      <div className="grid gap-4 md:grid-cols-2 md:gap-5">
        <Field>
          <Label htmlFor={id('prefix')}>
            {t('gen.prefix')} <OptionalHint required={false} />
          </Label>
          <Input
            className="font-mono"
            id={id('prefix')}
            maxLength={20}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            aria-describedby={id('prefix-help')}
            value={prefix}
            onChange={(e) => setPrefix(e.target.value)}
            onBlur={() => setPrefix(cleanPrefix(prefix))}
            onKeyDown={noSubmit}
          />
          <FieldDescription id={id('prefix-help')}>{t('gen.prefix_help')}</FieldDescription>
        </Field>
        <Field>
          <Label htmlFor={id('min')}>{t('gen.min')}</Label>
          <SuffixInput
            suffix={unitShort}
            id={id('min')}
            inputMode="decimal"
            autoComplete="off"
            value={min}
            onChange={(e) => setMin(e.target.value)}
            onKeyDown={noSubmit}
          />
        </Field>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium" role="status">
          {preview}
        </p>
        <Button variant="outline" className="w-full md:w-auto" disabled={fresh.length === 0} onClick={apply}>
          {t('gen.apply', { count: fresh.length })}
        </Button>
      </div>
    </div>
  )
}
