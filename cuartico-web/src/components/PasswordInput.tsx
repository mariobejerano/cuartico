import { Eye, EyeOff } from 'lucide-react'
import type { ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { DESKTOP_QUERY, useMediaQuery } from './useMediaQuery'
import { useLabelTooltip } from './useLabelTooltip'

type PasswordInputProps = Omit<ComponentProps<typeof Input>, 'type'> & {
  /** `id` obligatorio: el botón lo apunta con `aria-controls` y el `<Label htmlFor>` lo necesita. */
  id: string
  /** ¿Se ve lo escrito? Lo decide quien usa el campo (el login lo vuelve a ocultar tras un error de credenciales). */
  visible: boolean
  onVisibleChange: (visible: boolean) => void
}

/**
 * Campo de contraseña con botón ojo / ojo tachado (design system v0.2.2 §7.15; textos de copy.md §3).
 *
 *   <PasswordInput id="password" visible={show} onVisibleChange={setShow} {...register('password')} />
 *
 * - El icono y la etiqueta dicen lo que PASARÁ al pulsar: ojo + «Mostrar contraseña» mientras está oculta; ojo tachado
 *   + «Ocultar contraseña» mientras se ve. Sin `aria-pressed`: como el botón de tema, el nombre ya es el verbo, y
 *   «Ocultar contraseña, pulsado» sería una doble negación para un lector de pantalla.
 * - Botón de 44 × 44 px en todos los anchos, dentro del campo y pegado al final; por eso el campo mide 44 px (`h-11`)
 *   también en escritorio y deja sitio a la derecha (`pe-12`).
 * - Sin fondo al pasar el ratón (taparía el borde del campo): solo el icono pasa de `muted-foreground` a `foreground`.
 *   Foco hacia dentro (`-outline-offset-4`) para no confundirlo con el anillo del propio campo.
 * - Tooltip con el mismo texto solo en ≥ 768 px (`useLabelTooltip`, como el sol/luna). En móvil no hay hover.
 * - Componente CONTROLADO (como un `@RequestParam` que llega de fuera): el estado `visible` vive en el padre.
 *   Así el login puede volver a ocultarla, y «Cambiar contraseña» podrá reutilizar el mismo campo.
 */
export function PasswordInput({ id, visible, onVisibleChange, className, ...props }: PasswordInputProps) {
  const { t } = useTranslation()
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const label = t(visible ? 'login.hide_password' : 'login.show_password')
  const { triggerProps, tooltip } = useLabelTooltip<HTMLButtonElement>(label, { enabled: desktop })
  const Icon = visible ? EyeOff : Eye

  return (
    <div className="relative">
      {/* Al verse (type="text"), el corrector mejorado del navegador podría mandar la contraseña a un servidor y el
          teclado del móvil, cambiarle mayúsculas o palabras: se apagan los tres (Lupa, PR #26). */}
      <Input
        id={id}
        type={visible ? 'text' : 'password'}
        spellCheck={false}
        autoCapitalize="none"
        autoCorrect="off"
        className={cn('h-11 pe-12', className)}
        {...props}
      />
      <button
        type="button"
        aria-label={label}
        aria-controls={id}
        onClick={() => onVisibleChange(!visible)}
        className={cn(
          'absolute inset-y-0 end-0 grid size-11 cursor-pointer place-items-center rounded-md',
          'text-muted-foreground transition-colors duration-(--duration-fast) hover:text-foreground',
          'focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ring',
        )}
        {...triggerProps}
      >
        <Icon aria-hidden="true" className="size-5" />
      </button>
      {tooltip}
    </div>
  )
}
