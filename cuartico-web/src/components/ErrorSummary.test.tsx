import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { ErrorSummary } from './ErrorSummary'

afterEach(() => {
  document.title = ''
})

describe('ErrorSummary (design system v0.3 §7.16)', () => {
  it('sin errores no pinta nada ni toca el título', () => {
    document.title = 'Nuevo producto · Cuartico'
    const { container } = render(<ErrorSummary items={[]} submitCount={1} />)
    expect(container).toBeEmptyDOMElement()
    expect(document.title).toBe('Nuevo producto · Cuartico')
  })

  it('con errores: título con el número, foco, «Error:» en el título del documento y enlaces que llevan al campo', async () => {
    document.title = 'Nuevo producto · Cuartico'
    render(
      <>
        <input id="f-name" aria-label="Nombre" />
        <ErrorSummary
          items={[
            { id: 'f-name', message: 'Escribe el nombre del producto.' },
            { id: 'f-unit', message: 'Elige la unidad de medida.' },
          ]}
          submitCount={1}
        />
      </>,
    )
    const summary = screen.getByRole('alert', { name: 'Hay 2 problemas que corregir' })
    await waitFor(() => expect(summary).toHaveFocus())
    expect(document.title).toBe('Error: Nuevo producto · Cuartico')
    expect(within(summary).getByText('Pulsa cada error para ir al campo.')).toBeInTheDocument()

    await userEvent.setup().click(within(summary).getByRole('link', { name: 'Escribe el nombre del producto.' }))
    expect(screen.getByLabelText('Nombre')).toHaveFocus()
  })

  it('al corregirse todo desaparece y el título vuelve a ser el de antes', () => {
    document.title = 'Cuartico'
    const { rerender } = render(<ErrorSummary items={[{ id: 'x', message: 'Escribe tu usuario.' }]} submitCount={1} />)
    expect(document.title).toBe('Error: Cuartico')
    rerender(<ErrorSummary items={[]} submitCount={2} />)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(document.title).toBe('Cuartico')
  })
})
