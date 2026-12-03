import { act } from '@testing-library/react'
import { vi } from 'vitest'

/**
 * Simula el ancho de la ventana para `useMediaQuery` (jsdom no tiene `matchMedia`). Entiende `min-width` y `max-width`
 * en px. `resize(w)` cambia el ancho y avisa a los suscriptores, como el navegador al girar el móvil.
 * Se deshace con `vi.unstubAllGlobals()`.
 */
export function stubViewport(width: number) {
  let current = width
  const listeners = new Set<() => void>()
  const matches = (query: string) => {
    const min = /min-width:\s*([\d.]+)px/.exec(query)
    const max = /max-width:\s*([\d.]+)px/.exec(query)
    if (!min && !max) return false // otras media queries (p. ej. prefers-color-scheme: dark): no
    return (!min || current >= Number(min[1])) && (!max || current <= Number(max[1]))
  }
  vi.stubGlobal('matchMedia', (query: string) => ({
    media: query,
    get matches() {
      return matches(query)
    },
    addEventListener: (_type: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener),
  }))
  return {
    resize(next: number) {
      current = next
      act(() => listeners.forEach((listener) => listener()))
    },
  }
}
