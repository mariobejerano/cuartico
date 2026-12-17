import { CSPProvider } from '@base-ui/react/csp-provider'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { changeLanguage } from '../i18n'
import { installFakeApi, json, tokenPair } from '../test/fakeApi'
import { renderApp } from '../test/renderApp'
import { stubViewport } from '../test/viewport'
import { ThemeToggle } from './ThemeToggle'

afterEach(() => {
  vi.unstubAllGlobals()
})

const TOOLTIP = '[data-slot="tooltip-content"]'

describe('Botón sol/luna (design system §7.12, copy.md §11)', () => {
  it('en claro dice «Cambiar a modo oscuro»; al pulsar cambia al instante, se queda el foco y se anuncia', async () => {
    const ue = userEvent.setup()
    render(<ThemeToggle />)

    const button = screen.getByRole('button', { name: 'Cambiar a modo oscuro' })
    expect(button).not.toHaveAttribute('aria-pressed') // botón de acción: el nombre es el verbo
    await ue.click(button)

    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    expect(localStorage.getItem('cuartico.theme')).toBe('dark')
    expect(button).toHaveAccessibleName('Cambiar a modo claro')
    expect(button).toHaveFocus()
    expect(screen.getByRole('status')).toHaveTextContent('Modo oscuro activado')

    await ue.click(button)
    expect(document.documentElement).toHaveAttribute('data-theme', 'light')
    expect(screen.getByRole('status')).toHaveTextContent('Modo claro activado')
  })

  it('en inglés: «Switch to dark mode»', async () => {
    await changeLanguage('en')
    render(<ThemeToggle />)
    expect(screen.getByRole('button', { name: 'Switch to dark mode' })).toBeInTheDocument()
  })

  it('desde 768 px muestra el tooltip con el foco de teclado y lo cierra con Escape, sin crear <style> (CSP)', async () => {
    stubViewport(1024)
    const ue = userEvent.setup()
    render(
      <CSPProvider disableStyleElements>
        <ThemeToggle />
      </CSPProvider>,
    )
    await ue.tab()
    expect(screen.getByRole('button', { name: 'Cambiar a modo oscuro' })).toHaveFocus()
    expect(await screen.findByText('Cambiar a modo oscuro', { selector: TOOLTIP })).toBeVisible()
    expect(document.querySelectorAll('style')).toHaveLength(0)

    await ue.keyboard('{Escape}')
    expect(screen.queryByText('Cambiar a modo oscuro', { selector: TOOLTIP })).not.toBeInTheDocument()
  })

  it('en móvil no hay tooltip', async () => {
    stubViewport(360)
    const ue = userEvent.setup()
    render(<ThemeToggle />)
    await ue.tab()
    expect(screen.getByRole('button', { name: 'Cambiar a modo oscuro' })).toHaveFocus()
    expect(document.querySelector(TOOLTIP)).toBeNull()
  })

  it('el botón no se vuelve a crear (ni pierde el foco) al llegar el tooltip ni al cruzar los 768 px', async () => {
    // Hallazgo de Lupa (PR #19): al envolver el botón con el tooltip, React lo destruía y creaba otro sin foco.
    const viewport = stubViewport(1280)
    const ue = userEvent.setup()
    render(<ThemeToggle />)
    const button = screen.getByRole('button', { name: 'Cambiar a modo oscuro' })
    await ue.tab()

    // Llega el trozo del tooltip (carga diferida) y se abre: el botón es el mismo nodo del DOM y sigue enfocado.
    expect(await screen.findByText('Cambiar a modo oscuro', { selector: TOOLTIP })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Cambiar a modo oscuro' })).toBe(button)
    expect(button).toHaveFocus()

    // Se estrecha la ventana (móvil): sin tooltip, mismo botón, mismo foco.
    viewport.resize(360)
    expect(document.querySelector(TOOLTIP)).toBeNull()
    expect(screen.getByRole('button', { name: 'Cambiar a modo oscuro' })).toBe(button)
    expect(button).toHaveFocus()

    // Y vuelve a ensancharse.
    viewport.resize(800)
    expect(screen.getByRole('button', { name: 'Cambiar a modo oscuro' })).toBe(button)
    expect(button).toHaveFocus()
  })

  it('está en el login, junto al idioma, y el tema elegido no se borra al entrar ni al salir', async () => {
    const api = installFakeApi()
      .on('POST /api/v1/auth/login', () => json(200, tokenPair(1)))
      .on('POST /api/v1/auth/logout', () => json(204))
    const ue = userEvent.setup()
    renderApp('/login')

    // En el login: elegimos oscuro.
    await ue.click(await screen.findByRole('button', { name: 'Cambiar a modo oscuro' }))
    expect(screen.getByRole('combobox', { name: 'Idioma' })).toBeInTheDocument()

    // Entrar: sigue en oscuro.
    await ue.type(screen.getByLabelText('Usuario'), 'daniel')
    await ue.type(screen.getByLabelText('Contraseña'), 'secreta')
    await ue.click(screen.getByRole('button', { name: 'Entrar' }))
    await screen.findByRole('heading', { name: 'Hola, Daniel Rodríguez' })
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    expect(localStorage.getItem('cuartico.theme')).toBe('dark')
    expect(screen.getAllByRole('button', { name: 'Cambiar a modo claro' }).length).toBeGreaterThan(0)

    // Salir: la elección es del navegador, no del usuario (§7.12): no se borra.
    await ue.click(screen.getByRole('button', { name: 'Más' }))
    await ue.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Cerrar sesión' }))
    await screen.findByRole('heading', { name: 'Inicia sesión' })
    expect(api.calls('POST /api/v1/auth/logout')).toHaveLength(1)
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    expect(localStorage.getItem('cuartico.theme')).toBe('dark')
    expect(screen.getByRole('button', { name: 'Cambiar a modo claro' })).toBeInTheDocument()
  })
})
