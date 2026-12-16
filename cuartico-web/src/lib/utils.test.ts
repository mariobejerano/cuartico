import { describe, expect, it } from 'vitest'
import { cn } from './utils'

describe('cn con los tokens de Cuartico', () => {
  it('text-control es tamaño de letra: convive con un color de texto', () => {
    expect(cn('text-control text-foreground')).toBe('text-control text-foreground')
    expect(cn('text-control', 'text-base')).toBe('text-base')
  })

  it('h-control / size-control son medidas: la clase que llega después gana', () => {
    expect(cn('h-control px-3', 'h-11')).toBe('px-3 h-11')
    expect(cn('size-control', 'size-11')).toBe('size-11')
    expect(cn('h-control-sm', 'h-8')).toBe('h-8')
  })
})
