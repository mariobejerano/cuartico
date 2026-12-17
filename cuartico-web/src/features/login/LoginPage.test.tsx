import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { installFakeApi, json, networkError, problem, tokenPair } from '../../test/fakeApi'
import { renderApp } from '../../test/renderApp'

async function fillAndSubmit(username: string, password: string) {
  const u = userEvent.setup()
  if (username) await u.type(screen.getByLabelText('Usuario'), username)
  if (password) await u.type(screen.getByLabelText('Contraseña'), password)
  await u.click(screen.getByRole('button', { name: 'Entrar' }))
  return u
}

describe('Login (HU-01)', () => {
  it('despierta el servidor con /actuator/health en modo no-cors al cargar (CA-7)', async () => {
    const api = installFakeApi()
    renderApp('/login')
    await screen.findByRole('heading', { name: 'Inicia sesión' })
    const health = api.requests.find((r) => r.path === '/actuator/health')
    expect(health?.mode).toBe('no-cors')
  })

  it('login correcto: entra al inicio y ve su nombre y rol (CA-1)', async () => {
    const api = installFakeApi().on('POST /api/v1/auth/login', () => json(200, tokenPair(1)))
    const { router } = renderApp('/login')
    await screen.findByRole('heading', { name: 'Inicia sesión' })

    await fillAndSubmit('daniel', 'secret')

    expect(await screen.findByRole('heading', { name: 'Hola, Daniel Rodríguez' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/')
    expect(screen.getAllByText('Administrador').length).toBeGreaterThan(0)
    expect(api.calls('POST /api/v1/auth/login')[0].body).toEqual({ username: 'daniel', password: 'secret' })
  })

  it('credenciales inválidas: mensaje de la API, contraseña vacía y usuario conservado (CA-2)', async () => {
    installFakeApi().on('POST /api/v1/auth/login', () =>
      problem(401, 'auth.invalid_credentials', 'Usuario o contraseña incorrectos'),
    )
    renderApp('/login')
    await screen.findByRole('heading', { name: 'Inicia sesión' })

    await fillAndSubmit('daniel', 'wrong')

    expect(await screen.findByRole('alert')).toHaveTextContent('Usuario o contraseña incorrectos')
    expect(screen.getByLabelText('Usuario')).toHaveValue('daniel')
    expect(screen.getByLabelText('Contraseña')).toHaveValue('')
    expect(screen.getByLabelText('Contraseña')).toHaveFocus()
  })

  it('campos vacíos: marca obligatorios y NO llama a la API (CA-3)', async () => {
    const api = installFakeApi()
    renderApp('/login')
    await screen.findByRole('heading', { name: 'Inicia sesión' })

    await fillAndSubmit('', '')

    // Dos campos que pueden fallar: resumen de errores con foco (§7.2, §7.16) y cada mensaje en su campo
    const summary = await screen.findByRole('alert', { name: 'Hay 2 problemas que corregir' })
    expect(within(summary).getAllByRole('link').map((a) => a.textContent)).toEqual([
      'Escribe tu usuario.',
      'Escribe tu contraseña.',
    ])
    await waitFor(() => expect(summary).toHaveFocus())
    expect(screen.getByLabelText('Usuario')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByLabelText('Usuario')).toHaveAccessibleDescription('Escribe tu usuario.')
    expect(api.calls('POST /api/v1/auth/login')).toHaveLength(0)
  })

  it('envío único: mientras carga el botón está deshabilitado y un doble clic hace una sola petición (CA-4)', async () => {
    let release: (r: Response) => void = () => {}
    const api = installFakeApi().on('POST /api/v1/auth/login', () => new Promise<Response>((r) => (release = r)))
    renderApp('/login')
    await screen.findByRole('heading', { name: 'Inicia sesión' })

    const u = userEvent.setup()
    await u.type(screen.getByLabelText('Usuario'), 'daniel')
    await u.type(screen.getByLabelText('Contraseña'), 'secret')
    await u.dblClick(screen.getByRole('button', { name: 'Entrar' }))

    const busy = await screen.findByRole('button', { name: 'Entrando…' })
    expect(busy).toBeDisabled()
    expect(api.calls('POST /api/v1/auth/login')).toHaveLength(1)
    release(json(200, tokenPair(1)))
    await screen.findByRole('heading', { name: 'Hola, Daniel Rodríguez' })
  })

  it('con sesión válida, abrir /login lleva al inicio (CA-5)', async () => {
    localStorage.setItem('cuartico.refreshToken', 'refresh-1')
    installFakeApi().on('POST /api/v1/auth/refresh', () => json(200, tokenPair(2)))
    const { router } = renderApp('/login')
    await screen.findByRole('heading', { name: 'Hola, Daniel Rodríguez' })
    expect(router.state.location.pathname).toBe('/')
  })

  it('sin sesión, una ruta protegida va al login y después vuelve a ella con su búsqueda (CA-6)', async () => {
    installFakeApi()
      .on('POST /api/v1/auth/login', () => json(200, tokenPair(1)))
      .on('GET /api/v1/products', () => json(200, { content: [], page: 0, size: 20, totalElements: 0, totalPages: 0 }))
      .on('GET /api/v1/categories', () => json(200, []))
    const { router } = renderApp('/products?q=arroz')
    await screen.findByRole('heading', { name: 'Inicia sesión' })
    expect(router.state.location.pathname).toBe('/login')
    expect(router.state.location.search).toBe('?redirect=%2Fproducts%3Fq%3Darroz')

    await fillAndSubmit('daniel', 'secret')

    await screen.findByRole('heading', { name: 'No hay productos que coincidan con «arroz»' })
    expect(router.state.location.pathname).toBe('/products')
    expect(router.state.location.search).toBe('?q=arroz')
  })

  it.each(['//evil.com', 'https://evil.com', '/\\evil.com', 'javascript:alert(1)'])(
    'una ruta de retorno externa (%s) se ignora y va al inicio (CA-6)',
    async (redirect) => {
      installFakeApi().on('POST /api/v1/auth/login', () => json(200, tokenPair(1)))
      const { router } = renderApp(`/login?redirect=${encodeURIComponent(redirect)}`)
      await screen.findByRole('heading', { name: 'Inicia sesión' })
      await fillAndSubmit('daniel', 'secret')
      await screen.findByRole('heading', { name: 'Hola, Daniel Rodríguez' })
      expect(router.state.location.pathname).toBe('/')
    },
  )

  it('sin conexión: error traducido con «Reintentar» y el usuario escrito se conserva (CA-9)', async () => {
    const api = installFakeApi().on('POST /api/v1/auth/login', networkError, () => json(200, tokenPair(1)))
    renderApp('/login')
    await screen.findByRole('heading', { name: 'Inicia sesión' })

    const u = await fillAndSubmit('daniel', 'secret')

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos conectar con el servidor')
    expect(screen.getByLabelText('Usuario')).toHaveValue('daniel')

    await u.click(screen.getByRole('button', { name: 'Reintentar' }))
    await screen.findByRole('heading', { name: 'Hola, Daniel Rodríguez' })
    expect(api.calls('POST /api/v1/auth/login')).toHaveLength(2)
  })

  it('5xx con ProblemDetail muestra su detail; sin cuerpo, un texto genérico (CA-10)', async () => {
    installFakeApi().on(
      'POST /api/v1/auth/login',
      () => problem(500, 'internal.error', 'Error interno del servidor'),
      () => new Response('{not json', { status: 500 }),
    )
    renderApp('/login')
    await screen.findByRole('heading', { name: 'Inicia sesión' })

    const u = await fillAndSubmit('daniel', 'secret')
    expect(await screen.findByRole('alert')).toHaveTextContent('Error interno del servidor')

    await u.click(screen.getByRole('button', { name: 'Reintentar' }))
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent('Algo salió mal en el servidor. Inténtalo de nuevo en unos minutos.'),
    )
    expect(screen.getByRole('alert')).not.toHaveTextContent('{')
  })

  it('al recargar con refresh guardado se ve «Comprobando tu sesión…» y luego entra (CA-11)', async () => {
    localStorage.setItem('cuartico.refreshToken', 'refresh-1')
    let release: (r: Response) => void = () => {}
    installFakeApi().on('POST /api/v1/auth/refresh', () => new Promise<Response>((r) => (release = r)))
    renderApp('/')

    expect(await screen.findByText('Comprobando tu sesión…')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Inicia sesión' })).not.toBeInTheDocument()
    release(json(200, tokenPair(2)))
    await screen.findByRole('heading', { name: 'Hola, Daniel Rodríguez' })
  })

  it('si el refresh guardado ya no vale, va al login con «Tu sesión ha terminado» (CA-15)', async () => {
    localStorage.setItem('cuartico.refreshToken', 'refresh-1')
    installFakeApi().on('POST /api/v1/auth/refresh', () => problem(401, 'auth.refresh_expired', 'x'))
    renderApp('/products')
    expect(await screen.findByText('Tu sesión ha terminado, vuelve a iniciar sesión.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Inicia sesión' })).toBeInTheDocument()
  })

  it('si al arrancar no hay conexión, conserva la sesión y ofrece «Reintentar» (CA-9)', async () => {
    localStorage.setItem('cuartico.refreshToken', 'refresh-1')
    installFakeApi().on('POST /api/v1/auth/refresh', networkError, networkError, () => json(200, tokenPair(2)))
    renderApp('/')

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos conectar con el servidor')
    expect(localStorage.getItem('cuartico.refreshToken')).toBe('refresh-1')
    await userEvent.setup().click(screen.getByRole('button', { name: 'Reintentar' }))
    await screen.findByRole('heading', { name: 'Hola, Daniel Rodríguez' })
  })

  it('cambiar el idioma traduce todo sin recargar y se recuerda (CA-22)', async () => {
    installFakeApi()
    renderApp('/login')
    await screen.findByRole('heading', { name: 'Inicia sesión' })

    // Propuesta B (TT-19, fase 3): un desplegable «Idioma» al pie de la tarjeta, no botones.
    await userEvent.setup().selectOptions(screen.getByRole('combobox', { name: 'Idioma' }), 'English')

    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument()
    expect(screen.getByLabelText('Username')).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Language' })).toHaveValue('en')
    expect(screen.getByRole('option', { name: 'English' })).toHaveAttribute('lang', 'en')
    expect(localStorage.getItem('cuartico.lang')).toBe('en')
    expect(document.documentElement.lang).toBe('en')
    expect(document.title).toBe('Cuartico · Log in')
  })

  it('idioma y sol/luna van juntos al pie, después de «Entrar» y de la ayuda (design system §7.12)', async () => {
    installFakeApi()
    renderApp('/login')
    await screen.findByRole('heading', { name: 'Inicia sesión', level: 1 })

    const submit = screen.getByRole('button', { name: 'Entrar' })
    const help = screen.getByText(/¿Olvidaste tu contraseña\?/)
    const language = screen.getByRole('combobox', { name: 'Idioma' })
    const theme = screen.getByRole('button', { name: 'Cambiar a modo oscuro' })

    // Orden del documento = orden de tabulación: primero el formulario, luego la ayuda y las preferencias.
    const follows = (a: Element, b: Element) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)
    expect(follows(submit, help)).toBe(true)
    expect(follows(help, language)).toBe(true)
    expect(follows(language, theme)).toBe(true)
    // En la misma fila: comparten contenedor.
    expect(language.closest('div')?.parentElement).toBe(theme.parentElement)
    // Todo dentro del único landmark <main id="main">.
    expect(screen.getByRole('main')).toContainElement(theme)
  })

  it('mostrar y ocultar la contraseña: botón de icono cuya etiqueta dice la acción, sin aria-pressed (§7.15)', async () => {
    installFakeApi()
    renderApp('/login')
    await screen.findByRole('heading', { name: 'Inicia sesión' })
    const u = userEvent.setup()
    const password = screen.getByLabelText('Contraseña')
    await u.type(password, 'secret')

    const show = screen.getByRole('button', { name: 'Mostrar contraseña' })
    expect(show).toHaveAttribute('aria-controls', 'password')
    expect(show).not.toHaveAttribute('aria-pressed') // la etiqueta cambia: «pulsado» sería una doble negación
    await u.click(show)
    expect(password).toHaveAttribute('type', 'text')
    expect(password).toHaveValue('secret') // lo escrito no se borra

    // Es el MISMO botón (no se vuelve a montar): el foco se queda en él y ahora ofrece ocultar.
    const hide = screen.getByRole('button', { name: 'Ocultar contraseña' })
    expect(hide).toBe(show)
    expect(hide).toHaveFocus()
    await u.click(hide)
    expect(password).toHaveAttribute('type', 'password')
  })

  it('tras un error de credenciales la contraseña se vacía y vuelve a ocultarse (CA-2, §7.15)', async () => {
    installFakeApi().on('POST /api/v1/auth/login', () =>
      problem(401, 'auth.invalid_credentials', 'Usuario o contraseña incorrectos'),
    )
    renderApp('/login')
    await screen.findByRole('heading', { name: 'Inicia sesión' })
    const u = userEvent.setup()
    await u.type(screen.getByLabelText('Usuario'), 'daniel')
    await u.type(screen.getByLabelText('Contraseña'), 'wrong')
    await u.click(screen.getByRole('button', { name: 'Mostrar contraseña' }))
    expect(screen.getByLabelText('Contraseña')).toHaveAttribute('type', 'text')

    await u.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Usuario o contraseña incorrectos')
    expect(screen.getByLabelText('Contraseña')).toHaveValue('')
    expect(screen.getByLabelText('Contraseña')).toHaveAttribute('type', 'password')
    expect(screen.getByRole('button', { name: 'Mostrar contraseña' })).toBeInTheDocument()
  })

  it('el botón de contraseña habla inglés con la interfaz en inglés', async () => {
    installFakeApi()
    renderApp('/login')
    await screen.findByRole('heading', { name: 'Inicia sesión' })
    const u = userEvent.setup()
    await u.selectOptions(screen.getByRole('combobox', { name: 'Idioma' }), 'English')
    await u.click(await screen.findByRole('button', { name: 'Show password' }))
    expect(screen.getByRole('button', { name: 'Hide password' })).toBeInTheDocument()
  })
})
