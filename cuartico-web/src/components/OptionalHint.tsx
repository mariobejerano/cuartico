import { useTranslation } from 'react-i18next'

/**
 * «(obligatorio)» / «(opcional)» tras la etiqueta de un campo, en `muted-foreground` y peso normal (design system §7.2).
 * Vive en `components/` (TT-19, fase 6) porque lo usan formularios de varios módulos: productos, variantes y categorías.
 */
export function OptionalHint({ required }: { required: boolean }) {
  const { t } = useTranslation()
  return <span className="font-normal text-muted-foreground">{t(required ? 'common.required' : 'common.optional')}</span>
}
