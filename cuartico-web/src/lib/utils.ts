import { createCn } from 'cn/config'

/**
 * `cn` junta clases condicionales y resuelve conflictos de Tailwind (`px-2` + `px-4` → `px-4`).
 * Es el paquete `cn` de shadcn (sustituye a clsx + tailwind-merge). Los componentes de shadcn lo importan desde aquí.
 *
 * Por qué `createCn` y no el `cn` tal cual (TT-19, fase 6): para resolver un conflicto, `cn` tiene que saber a qué
 * grupo pertenece cada clase, y no conoce los nombres propios de tokens.css (§5, `@theme`):
 * - `text-control` (tamaño de letra por densidad) lo tomaba por un COLOR: junto a `text-foreground` lo borraba, y
 *   botones e inputs se quedaban sin su tamaño (16 px en móvil / 14 px en escritorio).
 * - `h-control` no lo reconocía como alto: con `h-11` se quedaban las dos y ganaba la que el CSS pusiera después.
 * Analogía Java: es registrar un tipo propio en el `ObjectMapper` para que lo serialice como debe.
 */
export const cn = createCn({
  extend: {
    theme: {
      spacing: ['control', 'control-sm'], // h-control, size-control, min-h-control, h-control-sm…
      text: ['control'], // text-control = tamaño de letra
    },
  },
})
