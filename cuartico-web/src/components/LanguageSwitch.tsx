import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { changeLanguage, SUPPORTED_LANGUAGES, type Language } from '../i18n'

/**
 * Selector de idioma (HU-01 CA-22): un `<select>` nativo con su etiqueta «Idioma». Los nombres se muestran en su
 * propio idioma («Español», «English», con `lang`), nunca traducidos.
 * - `layout="stacked"` (por defecto): etiqueta encima (zona de cuenta: hoja «Cuenta» y pie de la barra lateral). La
 *   etiqueta hereda el color de donde esté (claro sobre la barra teal).
 * - `layout="inline"`: etiqueta a la izquierda en `muted-foreground` y desplegable de 44 px (pie de la tarjeta del
 *   login, en la misma fila que el botón sol/luna; design system v0.2 §7.12, propuesta B). Desde la fase 3 (TT-19)
 *   sustituye a los botones «Español | English» de v0.1.
 * El desplegable es siempre `card`. `className` va al `<select>` (p. ej. el foco ámbar claro sobre la barra teal).
 */
export function LanguageSwitch({ layout = 'stacked', className }: { layout?: 'stacked' | 'inline'; className?: string }) {
  const { t, i18n } = useTranslation()
  const id = useId()
  const current = i18n.language as Language
  const inline = layout === 'inline'

  return (
    <div className={inline ? 'flex items-center gap-2' : 'grid gap-1'}>
      <label className={cn('text-sm', inline ? 'text-muted-foreground' : 'font-medium')} htmlFor={id}>
        {t('common.language')}
      </label>
      <select
        id={id}
        className={cn(
          'cursor-pointer rounded-md border border-solid border-input bg-card px-2 text-foreground',
          '[font-family:inherit] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
          inline ? 'h-11 w-auto text-sm' : 'h-control w-full text-control',
          className,
        )}
        value={current}
        onChange={(e) => void changeLanguage(e.target.value as Language)}
      >
        {SUPPORTED_LANGUAGES.map((lng) => (
          <option key={lng} value={lng} lang={lng}>
            {t(`language.${lng}`)}
          </option>
        ))}
      </select>
    </div>
  )
}
