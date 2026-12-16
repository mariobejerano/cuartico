import { CSPProvider } from '@base-ui/react/csp-provider'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { stubViewport } from '../test/viewport'
import { PasswordInput } from './PasswordInput'

afterEach(() => {
  vi.unstubAllGlobals()
})

const TOOLTIP = '[data-slot="tooltip-content"]'

/** El campo es controlado: en los tests, como en el login, el estado vive en el padre. */
function Harness() {
  const [visible, setVisible] = useState(false)
  return (
    <CSPProvider disableStyleElements>
      <label htmlFor="pw">Contraseña</label>
      <PasswordInput id="pw" visible={visible} onVisibleChange={setVisible} />
    </CSPProvider>
  )
}

describe('Campo de contraseña con botón ojo (design system §7.15)', () => {
  it('desde 768 px el botón muestra su etiqueta como tooltip con el foco, y cambia al pulsar; sin <style> (CSP)', async () => {
    stubViewport(1024)
    const ue = userEvent.setup()
    render(<Harness />)

    await ue.tab() // campo
    await ue.tab() // botón ojo
    expect(screen.getByRole('button', { name: 'Mostrar contraseña' })).toHaveFocus()
    expect(await screen.findByText('Mostrar contraseña', { selector: TOOLTIP })).toBeVisible()

    await ue.keyboard('{Enter}')
    expect(screen.getByLabelText('Contraseña')).toHaveAttribute('type', 'text')
    expect(await screen.findByText('Ocultar contraseña', { selector: TOOLTIP })).toBeVisible()
    expect(document.querySelectorAll('style')).toHaveLength(0)
  })

  it('sin corrector ni autocorrección, también al mostrarla (el texto no sale del navegador)', async () => {
    const ue = userEvent.setup()
    render(<Harness />)
    await ue.click(screen.getByRole('button', { name: 'Mostrar contraseña' }))
    const input = screen.getByLabelText('Contraseña')
    expect(input).toHaveAttribute('type', 'text')
    expect(input).toHaveAttribute('spellcheck', 'false')
    expect(input).toHaveAttribute('autocapitalize', 'none')
    expect(input).toHaveAttribute('autocorrect', 'off')
  })

  it('en móvil no hay tooltip', async () => {
    stubViewport(360)
    const ue = userEvent.setup()
    render(<Harness />)
    await ue.tab()
    await ue.tab()
    expect(screen.getByRole('button', { name: 'Mostrar contraseña' })).toHaveFocus()
    expect(document.querySelector(TOOLTIP)).toBeNull()
  })
})
