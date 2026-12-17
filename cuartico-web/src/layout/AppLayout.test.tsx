import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { stubViewport } from '../test/viewport'
import { RequireRole } from '../auth/guards'
import { hasRole } from '../auth/roles'
import { resetSessionForTests, session } from '../auth/session'
import { installFakeApi, json, tokenPair, user } from '../test/fakeApi'
import { renderApp } from '../test/renderApp'
import { render } from '@testing-library/react'

afterEach(() => {
  vi.unstubAllGlobals()
})

function loggedIn(role: 'ADMIN' | 'OPERATOR' = 'ADMIN') {
  localStorage.setItem('cuartico.refreshToken', 'refresh-1')
  return installFakeApi()
    .on('POST /api/v1/auth/refresh', () => json(200, tokenPair(2, role)))
    .on('GET /api/v1/products', () => json(200, { content: [], page: 0, size: 20, totalElements: 0, totalPages: 0 }))
    .on('GET /api/v1/categories', () => json(200, []))
}

describe('Layout del panel (HU-01 CA-24)', () => {
  it('muestra Inicio y Productos (sin «Usuarios») y la zona de cuenta con nombre y rol', async () => {
    loggedIn('OPERATOR')
    renderApp('/')
    await screen.findByRole('heading', { name: 'Hola, Daniel Rodríguez' })

    const navs = screen.getAllByRole('navigation', { name: 'Navegación principal' })
    for (const nav of navs) {
      expect(within(nav).getByRole('link', { name: 'Inicio' })).toBeInTheDocument()
      expect(within(nav).getByRole('link', { name: 'Productos' })).toBeInTheDocument()
      expect(within(nav).queryByRole('link', { name: /usuarios/i })).not.toBeInTheDocument()
    }
    expect(screen.getAllByText('Operador').length).toBeGreaterThan(0)
    expect(screen.getAllByRole('button', { name: 'Cuenta de Daniel Rodríguez' }).length).toBeGreaterThan(0)
  })

  it('navega a Productos (catálogo vacío) y marca el enlace activo', async () => {
    loggedIn()
    const { router } = renderApp('/')
    await screen.findByRole('heading', { name: 'Hola, Daniel Rodríguez' })

    const nav = screen.getAllByRole('navigation', { name: 'Navegación principal' })[0]
    await userEvent.setup().click(within(nav).getByRole('link', { name: 'Productos' }))

    expect(await screen.findByText('Todavía no hay productos')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/products')
    expect(within(nav).getByRole('link', { name: 'Productos' })).toHaveAttribute('aria-current', 'page')
  })

  it('Inicio vacío ofrece ir a productos', async () => {
    loggedIn()
    const { router } = renderApp('/')
    await screen.findByText('Aquí verás el resumen del negocio. Mientras tanto, empieza por el catálogo de productos.')
    await userEvent.setup().click(screen.getByRole('link', { name: 'Ir a productos' }))
    await screen.findByText('Todavía no hay productos')
    expect(router.state.location.pathname).toBe('/products')
  })

  it('ADMIN: «Más» abre la hoja con nombre, rol, «Gestión › Categorías», idioma y cerrar sesión (HU-15 D-4)', async () => {
    loggedIn()
    renderApp('/')
    await screen.findByRole('heading', { name: 'Hola, Daniel Rodríguez' })

    await userEvent.setup().click(screen.getByRole('button', { name: 'Más' }))

    const sheet = await screen.findByRole('dialog')
    expect(within(sheet).getByText('Gestión')).toBeInTheDocument()
    expect(within(sheet).getByRole('link', { name: 'Categorías' })).toHaveAttribute('href', '/categories')
    expect(within(sheet).getByRole('heading', { name: 'Daniel Rodríguez' })).toBeInTheDocument()
    expect(within(sheet).getByText('Administrador')).toBeInTheDocument()
    expect(within(sheet).getByLabelText('Idioma')).toBeInTheDocument()
    expect(within(sheet).getByRole('button', { name: 'Cerrar sesión' })).toBeInTheDocument()
  })

  it('cambiar el idioma desde la cuenta traduce el panel (CA-22)', async () => {
    loggedIn()
    renderApp('/')
    await screen.findByRole('heading', { name: 'Hola, Daniel Rodríguez' })
    const u = userEvent.setup()
    await u.click(screen.getByRole('button', { name: 'Más' }))
    const sheet = await screen.findByRole('dialog')
    await u.selectOptions(within(sheet).getByLabelText('Idioma'), 'en')
    expect(within(sheet).getByLabelText('Language')).toBeInTheDocument() // la hoja ya está en inglés
    // La hoja es modal: lo de detrás queda oculto a los lectores de pantalla hasta cerrarla.
    await u.click(within(sheet).getByRole('button', { name: 'Close' }))
    expect(await screen.findByRole('heading', { name: 'Hi, Daniel Rodríguez' })).toBeInTheDocument()
  })

  it('la hoja «Más» se cierra con Escape y devuelve el foco al botón que la abrió (design system §7.11)', async () => {
    loggedIn()
    renderApp('/')
    await screen.findByRole('heading', { name: 'Hola, Daniel Rodríguez' })
    const u = userEvent.setup()
    const more = screen.getByRole('button', { name: 'Más' })
    await u.click(more)
    expect(await screen.findByRole('dialog')).toBeInTheDocument()

    await u.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(more).toHaveFocus()
  })

  it('«Saltar al contenido» es lo primero que se enfoca y lleva a #main (WCAG 2.4.1)', async () => {
    loggedIn()
    renderApp('/')
    await screen.findByRole('heading', { name: 'Hola, Daniel Rodríguez' })
    await userEvent.setup().tab()

    const skip = screen.getByRole('link', { name: 'Saltar al contenido' })
    expect(skip).toHaveFocus()
    expect(skip).toHaveAttribute('href', '#main')
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main')
    expect(screen.getByRole('main')).toHaveAttribute('tabindex', '-1') // enfocable por código, fuera del orden del Tab
  })

  it('barra contraída (768–1023 px): los iconos enseñan su nombre en un tooltip; desde 1024 px, no', async () => {
    const viewport = stubViewport(800)
    loggedIn()
    renderApp('/')
    await screen.findByRole('heading', { name: 'Hola, Daniel Rodríguez' })
    const u = userEvent.setup()
    const sidebarNav = screen.getAllByRole('navigation', { name: 'Navegación principal' })[0]
    const products = within(sidebarNav).getByRole('link', { name: 'Productos' })

    await u.hover(products)
    expect(await screen.findByText('Productos', { selector: '[data-slot="tooltip-content"]' })).toBeVisible()
    await u.unhover(products)
    await waitFor(() => expect(document.querySelector('[data-slot="tooltip-content"]')).toBeNull())

    viewport.resize(1280) // con los textos a la vista, el tooltip sobra
    await u.hover(products)
    await new Promise((resolve) => setTimeout(resolve, 400)) // más que el retraso del hover (300 ms)
    expect(document.querySelector('[data-slot="tooltip-content"]')).toBeNull()
  })

  it('barra superior móvil: la marca lleva al inicio; en el formulario de producto, «atrás» al listado', async () => {
    loggedIn()
    const { router } = renderApp('/products/new')
    const back = await screen.findByRole('link', { name: 'Volver a productos' })
    expect(back).toHaveAttribute('href', '/products')
    router.navigate('/products')
    expect(await screen.findByText('Todavía no hay productos')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Volver a productos' })).not.toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Cuartico' }).every((a) => a.getAttribute('href') === '/')).toBe(true)
  })

  it('cerrar sesión: llama a /logout y vuelve al login sin ruta de retorno (CA-19)', async () => {
    const api = loggedIn().on('POST /api/v1/auth/logout', () => json(204))
    const { router } = renderApp('/products')
    await screen.findByText('Todavía no hay productos')
    const u = userEvent.setup()
    await u.click(screen.getByRole('button', { name: 'Más' }))
    await u.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Cerrar sesión' }))

    await screen.findByRole('heading', { name: 'Inicia sesión' })
    expect(router.state.location.pathname).toBe('/login')
    expect(router.state.location.search).toBe('')
    expect(api.calls('POST /api/v1/auth/logout')[0].body).toEqual({ refreshToken: 'refresh-2' })
    expect(localStorage.getItem('cuartico.refreshToken')).toBeNull()
  })

  it('logout en otra pestaña: esta vuelve al login sin interacción (CA-20)', async () => {
    loggedIn()
    renderApp('/')
    await screen.findByRole('heading', { name: 'Hola, Daniel Rodríguez' })

    localStorage.removeItem('cuartico.refreshToken')
    window.dispatchEvent(new StorageEvent('storage', { key: 'cuartico.refreshToken', newValue: null }))

    expect(await screen.findByRole('heading', { name: 'Inicia sesión' })).toBeInTheDocument()
  })

  it('una ruta desconocida muestra la página 404 con enlace al inicio (CA-26)', async () => {
    loggedIn()
    renderApp('/no-existe')
    expect(await screen.findByRole('heading', { level: 1, name: 'Esta página no existe' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ir al inicio' })).toHaveAttribute('href', '/')
  })
})

describe('Navegación de Categorías (HU-15 CA-24, CA-25)', () => {
  it('ADMIN ve «Categorías» en la barra lateral; OPERATOR no, y su pestaña sigue siendo «Cuenta» sin «Gestión»', async () => {
    loggedIn('ADMIN')
    const first = renderApp('/')
    await screen.findByRole('heading', { name: 'Hola, Daniel Rodríguez' })
    const nav = screen.getAllByRole('navigation', { name: 'Navegación principal' })[0]
    expect(within(nav).getByRole('link', { name: 'Categorías' })).toHaveAttribute('href', '/categories')
    // «Gestión» da nombre a su lista (también en la barra contraída, donde el título no se ve)
    const manage = within(nav).getByRole('list', { name: 'Gestión' })
    expect(within(manage).getByRole('link', { name: 'Categorías' })).toBeInTheDocument()
    first.unmount()

    resetSessionForTests()
    loggedIn('OPERATOR')
    renderApp('/')
    await screen.findByRole('heading', { name: 'Hola, Daniel Rodríguez' })
    for (const n of screen.getAllByRole('navigation', { name: 'Navegación principal' })) {
      expect(within(n).queryByRole('link', { name: 'Categorías' })).not.toBeInTheDocument()
    }
    await userEvent.setup().click(screen.getByRole('button', { name: 'Cuenta' }))
    expect(within(await screen.findByRole('dialog')).queryByText('Gestión')).not.toBeInTheDocument()
  })

  it('OPERATOR que llega por URL: «No tienes acceso a esta página» + «Ir a productos», sin pedir categorías', async () => {
    const api = loggedIn('OPERATOR')
    renderApp('/categories')
    expect(await screen.findByRole('heading', { level: 1, name: 'No tienes acceso a esta página' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ir a productos' })).toHaveAttribute('href', '/products')
    expect(api.calls('GET /api/v1/categories')).toHaveLength(0)
    expect(document.title).toBe('No tienes acceso a esta página') // título genérico, no el de la página protegida
  })
})

describe('Roles (HU-01 CA-25)', () => {
  it('hasRole', () => {
    expect(hasRole(user('ADMIN'), 'ADMIN')).toBe(true)
    expect(hasRole(user('OPERATOR'), 'ADMIN')).toBe(false)
    expect(hasRole(null, 'ADMIN')).toBe(false)
  })

  it('RequireRole oculta lo que el rol no permite', async () => {
    installFakeApi()
      .on('POST /api/v1/auth/login', () => json(200, tokenPair(1, 'OPERATOR')))
    await session.login('ana', 'x')
    const { rerender } = render(<RequireRole roles={['ADMIN']}>solo admin</RequireRole>)
    expect(screen.queryByText('solo admin')).not.toBeInTheDocument()

    installFakeApi().on('POST /api/v1/auth/login', () => json(200, tokenPair(1, 'ADMIN')))
    await session.login('daniel', 'x')
    rerender(<RequireRole roles={['ADMIN']}>solo admin</RequireRole>)
    expect(await screen.findByText('solo admin')).toBeInTheDocument()
  })
})
