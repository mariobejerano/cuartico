import type { ComponentProps } from 'react'
import { Button, ButtonSpinner } from '@/components/ui/button'
import { keepFocusOnPress } from './keepFocus'

type SubmitButtonProps = Omit<ComponentProps<typeof Button>, 'type' | 'onMouseDown'> & {
  /** Petición en curso: deshabilitado, spinner y `aria-busy`. */
  busy?: boolean
}

/**
 * Botón principal de un formulario («Guardar producto», «Crear categoría»…): `type="submit"` + spinner mientras guarda.
 *
 * Por qué existe (Vera, PR #23): con un campo vacío enfocado, al pulsar el botón el campo pierde el foco en el
 * `mousedown`; React Hook Form (`mode: 'onTouched'`) valida en ese instante y pinta el error bajo el campo; todo lo de
 * abajo baja unos píxeles y el `mouseup` cae fuera del botón. Sin `mousedown` y `mouseup` sobre el mismo elemento no
 * hay `click`: el primer clic se perdía.
 * Solución (`keepFocusOnPress`): cancelar el comportamiento por defecto del `mousedown` (mover el foco). El campo no
 * pierde el foco, nada se mueve, el `click` llega y `handleSubmit` valida TODO y lleva el foco al primer error. Con el
 * teclado no cambia nada (Intro y Espacio no pasan por el ratón) y en táctil el navegador simula el `mousedown` justo
 * antes del `click`. Los botones «Cancelar» de los formularios usan la misma regla (Lupa, PR #25).
 */
export function SubmitButton({ busy = false, disabled, children, ...props }: SubmitButtonProps) {
  return (
    <Button type="submit" disabled={busy || disabled} aria-busy={busy || undefined} {...keepFocusOnPress} {...props}>
      {busy && <ButtonSpinner />}
      {children}
    </Button>
  )
}
