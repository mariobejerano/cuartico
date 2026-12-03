import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { changeLanguage, SUPPORTED_LANGUAGES, type Language } from '../i18n'

/**
 * Selector de idioma (HU-01 CA-22). Los nombres se muestran en su propio idioma («Español», «English»).
 * - `buttons`: grupo de botones con `aria-pressed` (login, arriba a la derecha).
 * - `select`: desplegable con etiqueta (zona de cuenta: hoja «Cuenta» y pie de la barra lateral). Con Tailwind
 *   (TT-19, fase 2): la etiqueta hereda el color de donde esté (claro sobre la barra teal) y el desplegable es
 *   siempre `card`. `className` va al `<select>` (p. ej. el foco ámbar claro sobre la barra teal).
 */
export function LanguageSwitch({ variant, className }: { variant: 'buttons' | 'select'; className?: string }) {
  const { t, i18n } = useTranslation()
  const id = useId()
  const current = i18n.language as Language

  if (variant === 'buttons') {
    return (
      <div className="lang-switch" role="group" aria-label={t('common.language')}>
        {SUPPORTED_LANGUAGES.map((lng) => (
          <button
            key={lng}
            type="button"
            lang={lng}
            aria-pressed={current === lng}
            onClick={() => void changeLanguage(lng)}
          >
            {t(`language.${lng}`)}
          </button>
        ))}
      </div>
    )
  }

  return (
    <div className="grid gap-1">
      <label className="text-sm font-medium" htmlFor={id}>
        {t('common.language')}
      </label>
      <select
        id={id}
        className={cn(
          'h-control w-full cursor-pointer rounded-md border border-solid border-input bg-card px-2 text-control text-foreground',
          '[font-family:inherit] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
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
