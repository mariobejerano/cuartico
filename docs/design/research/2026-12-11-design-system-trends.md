# Investigación (Haiku 5.5, 2026-12-11): design systems y UI 2025-2026

Fuentes oficiales consultadas el 2026-12-11; lo no confirmado se marca.

## 1. shadcn/ui y Tailwind v4
- Tailwind v4.0 (2025-01-22): config CSS-first con `@theme`, tokens como variables CSS. https://tailwindcss.com/blog/tailwindcss-v4
- Tailwind v4.1 (2025-04-03), v4.3 (2026-05-08: scrollbar, colores nuevos). https://tailwindcss.com/blog
- shadcn/ui soporte Tailwind v4 (2025-02). https://ui.shadcn.com/docs/changelog
- Estilos `npx shadcn create` (2025-12): Vega, Nova (padding reducido, compacto), Maia, Lyra, Mira ("Compact. Made for dense interfaces."; la más afín a back-office). https://ui.shadcn.com/docs/changelog/2025-12-shadcn-create
- Luma (2026-03): geometría redondeada, elevación suave, sin cristal, menos denso. https://ui.shadcn.com/docs/changelog/2026-03-luma
- Base UI por defecto (2026-07); Radix no se depreca. https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default
- Bloques en Radix y Base UI (2026-02), incl. sidebar y dashboard. https://ui.shadcn.com/docs/changelog/2026-02-blocks
- Sidebar: `collapsible` offcanvas/icon/none; atajo Ctrl/Cmd+B (2024-10). https://ui.shadcn.com/docs/components/radix/sidebar
- Charts: Recharts v3, colores `--chart-*`, `.dark`. https://ui.shadcn.com/docs/components/radix/chart
- "base-nova": no aparece en el changelog oficial; solo un tercero (Shadcnblocks, 2026-02-05). Verificar.

## 2. Sistemas de referencia
- Material 3 Expressive (2025-05-13): color dinámico, tipografía enfatizada, formas y movimiento con rebote; orientado a Android/Wear OS. Trasladable: jerarquía tipográfica; poco aplicable a paneles densos. https://blog.google/products/android/material-3-expressive-android-wearos-launch/
- Apple Liquid Glass (2025-06-09, act. 2025-09-09): no usarlo en la capa de contenido; con moderación; capa oscura al 35 % sobre fondo brillante. Trasladable: navegación flotante, tablas y formularios sobre superficies sólidas. https://developer.apple.com/design/human-interface-guidelines/materials.md
- Fluent 2: sin fechas ni pautas concretas verificadas. https://fluent2.microsoft.design/get-started/whatisnew
- Carbon v11: probablemente 2022 (no confirmado); temas claro/oscuro, tokens renombrados, layout CSS grid.

## 3. Color, contraste y modo oscuro
- Tailwind v4: paleta OKLCH por defecto.
- APCA no adoptado; WCAG 3 sigue siendo borrador (W3C, act. 2026-11-16; Roselli, 2026-04). Referencia práctica: WCAG 2.x. https://www.w3.org/WAI/standards-guidelines/wcag/wcag3-intro/ · https://adrianroselli.com/2026/04/wcag3-contrast-as-of-april-2026.html
- Modo oscuro: variables en `:root` y sobrescritura en `.dark`.

## 4. Tipografía
- Inter 4.x con eje óptico `opsz` (fecha no confirmada). https://github.com/rsms/inter/releases
- Geist (Vercel), SIL OFL. https://vercel.com/font
- Tamaño base 14-16 px para interfaces densas: sin fuente primaria.

## 5. Patrones
- Command palette (⌘K): Command/CommandDialog de shadcn (cmdk). https://ui.shadcn.com/docs/components/radix/command
- Toast nuevo para Base UI (2026-07): acciones, promesas, apilado, deslizar. https://ui.shadcn.com/docs/changelog/2026-07-toast
- Sheets/drawers: el sidebar móvil usa Sheet.
- Skeletons, empty states e IA: no verificados ("AI Elements" 2026-10 solo como título en el índice).

## Huecos
- Fecha de Base UI 1.0, pautas de M3 para botones/FAB/navegación, Fluent 2 y Carbon: sin verificar.
