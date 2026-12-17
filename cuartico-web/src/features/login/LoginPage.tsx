import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { TriangleAlert } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Card } from '@/components/ui/card'
import { Field, FieldError } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { wakeServer } from '../../api/auth'
import { isApiError } from '../../api/errors'
import { session } from '../../auth/session'
import { useSession } from '../../auth/useSession'
import { ErrorAlert } from '../../components/ErrorAlert'
import { ErrorSummary, type ErrorSummaryItem } from '../../components/ErrorSummary'
import { messageForError, type UiMessage } from '../../components/errorMessage'
import { LanguageSwitch } from '../../components/LanguageSwitch'
import { PasswordInput } from '../../components/PasswordInput'
import { ServerWakingNotice } from '../../components/ServerWakingNotice'
import { SubmitButton } from '../../components/SubmitButton'
import { ThemeToggle } from '../../components/ThemeToggle'
import { useDocumentTitle } from '../../components/useDocumentTitle'
import { LogoMark } from '../../layout/LogoMark'
import { loginSchema, type LoginForm } from './loginSchema'

/**
 * Pantalla de login (HU-01; design system v0.2, propuesta B del prototipo redesign-proposals.html).
 * Solo pinta y recoge datos: la lógica de sesión vive en `auth/session.ts`.
 * Al iniciar sesión no navegamos desde aquí: la guarda `GuestOnly` ve la sesión nueva y redirige (CA-1, CA-6).
 *
 * Estructura (de arriba abajo): marca + título → tarjeta con el formulario (franja teal→ámbar arriba) →
 * pie con la ayuda y, en una fila, «Idioma» y el botón sol/luna (§7.12: la preferencia es del navegador y quien
 * entra de noche no tiene que deslumbrarse primero).
 */
export function LoginPage() {
  const { t } = useTranslation()
  useDocumentTitle('login.page_title')
  const sessionState = useSession()
  const [error, setError] = useState<UiMessage | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [hideEndedNotice, setHideEndedNotice] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    formState: { errors, isSubmitting, submitCount },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
    mode: 'onSubmit', // D1 (§7.2): solo al enviar
    reValidateMode: 'onSubmit',
    shouldFocusError: false, // el foco va al resumen de errores (§7.16)
  })

  const summaryItems: ErrorSummaryItem[] = [
    ...(errors.username ? [{ id: 'username', message: t(errors.username.message ?? '') }] : []),
    ...(errors.password ? [{ id: 'password', message: t(errors.password.message ?? '') }] : []),
  ]

  // useMutation (TanStack Query): ejecuta la llamada y nos da su estado (`isPending`…) sin escribirlo a mano.
  const login = useMutation({
    mutationFn: (form: LoginForm) => session.login(form.username, form.password),
    onError: (e) => {
      setError(messageForError(e))
      if (isApiError(e) && e.code === 'auth.invalid_credentials') {
        setValue('password', '') // CA-2: se vacía la contraseña, el usuario se conserva
        setShowPassword(false) // §7.15: y vuelve a ocultarse, para que la siguiente no quede a la vista por descuido
        setFocus('password')
      }
    },
  })

  // Efecto al montar: despertar el servidor (CA-7) y, solo en escritorio, poner el foco en «Usuario».
  useEffect(() => {
    wakeServer()
    if (window.matchMedia?.('(min-width: 768px)').matches) setFocus('username')
  }, [setFocus])

  const onSubmit = (form: LoginForm) => {
    if (login.isPending) return // CA-4: un doble clic no produce dos peticiones
    setError(null)
    setHideEndedNotice(true)
    login.mutate(form)
  }
  const submit = handleSubmit(onSubmit) // CA-3: si Zod falla, onSubmit no se llama (ni la API)

  const busy = login.isPending || isSubmitting // botón deshabilitado desde el primer clic (CA-4)
  const showEnded = sessionState.status === 'anonymous' && sessionState.reason === 'ended' && !hideEndedNotice

  return (
    // `--login-bg` (tokens.css): arena con dos halos suaves, teal arriba a la izquierda y ámbar abajo a la derecha.
    <main
      id="main"
      className="grid min-h-svh place-items-center px-4 py-6 text-foreground [background:var(--login-bg)]"
    >
      <div className="grid w-full max-w-sm gap-5">
        <div className="grid justify-items-center gap-1 text-center">
          {/* La marca es decorativa: el título de la página ya es el <h1>. */}
          <div aria-hidden="true" className="mb-3 flex items-center gap-2 text-xl font-bold">
            <LogoMark className="size-9" />
            {t('app.name')}
          </div>
          <h1 className="text-2xl leading-tight font-bold">{t('login.title')}</h1>
          <p className="text-muted-foreground">{t('login.subtitle')}</p>
        </div>

        {/* La franja de 4 px (teal → ámbar) es un pseudo-elemento `before:`: puro adorno, sin nodo en el DOM. */}
        <Card
          className={cn(
            'relative overflow-hidden py-0 md:py-0',
            "before:absolute before:inset-x-0 before:top-0 before:h-1 before:content-['']",
            'before:bg-linear-to-r before:from-primary before:to-sidebar-primary',
          )}
        >
          <form className="grid gap-4 px-5 py-6" onSubmit={submit} noValidate>
            <div className="grid gap-3 empty:hidden">
              {showEnded && (
                <Alert variant="warning">
                  <TriangleAlert aria-hidden="true" />
                  <AlertDescription>{t('session.ended')}</AlertDescription>
                </Alert>
              )}
              {login.isPending && <ServerWakingNotice />}
              {error && <ErrorAlert message={error} onRetry={() => void submit()} />}
            </div>
            <ErrorSummary items={summaryItems} submitCount={submitCount} />

            <Field>
              <Label htmlFor="username">{t('login.username')}</Label>
              <FieldError id="username-error">{errors.username?.message && t(errors.username.message)}</FieldError>
              {/* 44 px también en escritorio, como «Contraseña» (su botón ojo mide 44 px, §7.15) y «Entrar». */}
              <Input
                id="username"
                className="h-11"
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                aria-invalid={errors.username ? true : undefined}
                aria-describedby={errors.username ? 'username-error' : undefined}
                {...register('username')}
              />
            </Field>

            <Field>
              <Label htmlFor="password">{t('login.password')}</Label>
              <FieldError id="password-error">{errors.password?.message && t(errors.password.message)}</FieldError>
              <PasswordInput
                id="password"
                visible={showPassword}
                onVisibleChange={setShowPassword}
                autoComplete="current-password"
                aria-invalid={errors.password ? true : undefined}
                aria-describedby={errors.password ? 'password-error' : undefined}
                {...register('password')}
              />
            </Field>

            <SubmitButton busy={busy} className="h-11 w-full text-base">
              {t(busy ? 'login.submitting' : 'login.submit')}
            </SubmitButton>
          </form>
        </Card>

        <div className="grid justify-items-center gap-3 text-center">
          <p className="max-w-xs text-sm text-muted-foreground">{t('login.forgot_help')}</p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <LanguageSwitch layout="inline" />
            {/* 44 px también en escritorio (§7.12, fila del login). */}
            <ThemeToggle className="md:size-11" />
          </div>
        </div>
      </div>
    </main>
  )
}
