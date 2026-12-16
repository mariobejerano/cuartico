# Design system de Cuartico (v0.3)

> Responsable: Lienzo · Sprint 3 (TT-19) · **Estado: la base v0.2 la aprobó la supervisión el 2026-11-26.** Las revisiones posteriores no son aprobaciones nuevas:
> v0.2.1 (2026-12-08) alinea §7.9, §7.11 y §7.13 con el código mergeado (PR #20). v0.2.2 (2026-12-08) alinea el documento con las fases 3 y 4 (PR #22 y develop `ea3a8ec`), documenta el botón de contraseña con icono (aprobado por la supervisión para la fase 6) y recoge **tres cambios aprobados por la supervisión el 2026-12-08** para la fase 6 ([§14](#14-aprobación-de-la-supervisión-v022)). Ver Historial.
> **v0.3 (2026-12-16)** recoge el [mockup 2026](mockup-2026.md), **aprobado por la supervisión el 2026-12-16** (decisiones D1–D8), y cierra las dudas de la fase 6 (PR #26). Cada cambio va marcado **(A)** = se implementa ya en un PR de seguimiento, o **(B)** = espera a su historia. Resumen y lista para Forja-Front en [§15](#15-v03-mockup-2026-aprobado-2026-12-16).
> Base aprobada: propuesta B, tema claro y oscuro, botón sol/luna, densidad, badge «Activo» y filtro segmentado
> ([redesign-proposals.md §6](redesign-proposals.md#6-decisiones-de-la-supervisión-2026-11-13), 2026-11-13).
> Técnica: [ADR-004](../analysis/adr/ADR-004-tailwind-shadcn.md) (Tailwind v4 + shadcn/ui sobre Base UI, CSP intacta, sin Sonner); si algo de aquí lo contradice, manda el ADR.
> Tokens: [`tokens.css`](tokens.css) v0.3 · Prototipos de referencia: [`prototypes/redesign-proposals.html`](prototypes/redesign-proposals.html) (propuesta B) y [`prototypes/mockup-2026.html`](prototypes/mockup-2026.html) (v0.3).
> v0.1 (aprobada 2026-11-05) queda sustituida por este documento. Cada sección indica **[Sustituye a v0.1]**, **[Nuevo]** o **[Sin cambios]**.

Este documento define la base visual del panel interno **`cuartico-web`**. La tienda **Combazo** (fase 2) reutilizará
la misma estructura de tokens con otra identidad (ver [§12](#12-preparado-para-combazo-sustituye-a-v01-nombres-nuevos)).

## Qué cambia respecto a v0.1 (resumen)

| Tema | v0.1 | v0.2 | Por qué |
|---|---|---|---|
| Implementación | CSS propio, 0 librerías | Tailwind v4 + shadcn/ui (Base UI), código copiado al repo | ADR-004: componentes accesibles (menú, toast, drawer) sin escribirlos a mano |
| Nombres de tokens | `--color-action-primary-bg`… con capa `--base-*` | Nombres de shadcn (`--primary`, `--muted`, `--ring`…) sin capa base | El paso a `@theme` es directo y los componentes de shadcn funcionan sin traducir nombres |
| Paleta | Pizarra fría, fondo `#f8fafc` | Arena cálida `#faf8f5`, barra lateral teal oscuro | Identidad reconocible (propuesta B) |
| Foco | Azul `#1d4ed8` | Ámbar `#b45309` (claro) / `#fcd34d` (oscuro) | Se distingue del botón teal y de los enlaces |
| Densidad | 44 px / 16 px en todo | 40 px / 14 px solo ≥ 768 px; 44 px / 16 px en móvil | Más filas visibles en escritorio sin perder objetivo táctil |
| Radios | 4 / 8 / 12 px | 8 / 10 / 12 / 16 px desde `--radius: 12px`; badges en píldora | Más cálido, como B |
| Estado de producto | Solo se marcaba «Inactivo» | Badge «Activo» **siempre** visible | Aprobado 2026-11-13 |
| Filtro de estado | `<select>` | Segmentado Activos · Inactivos · Todos | Un toque menos |
| Acciones de fila | Botón ghost «Editar» | Menú «⋯» (Base UI Menu) | Cabe en 360 px y escala a más acciones |
| Modales | `<dialog>` nativo | Base UI Dialog / AlertDialog / Drawer | El ADR retira el polyfill de `<dialog>` |
| Tema | Automático + conmutador sin especificar | Botón **sol / luna** especificado (§7.12) | Decisión de la supervisión |

---

## 1. Principios **[Sustituye a v0.1: cambian 3 y 5]**

| # | Principio | Qué significa en la práctica |
|---|---|---|
| 1 | **Rápido de operar** | Acción principal siempre visible, formularios cortos, confirmación solo en acciones destructivas o que bloquean uso (desactivar). |
| 2 | **Móvil primero** | Se diseña a 360 px y se amplía. Objetivos táctiles ≥ 44 px en < 768 px. Navegación al alcance del pulgar. |
| 3 | **Ligero en redes lentas** | 0 fuentes web, sin imágenes decorativas, iconos `lucide-react` (SVG, solo los importados). Tailwind genera **CSS estático** en el build (nada de CSS-in-JS): la CSP `style-src 'self'` sigue intacta. Peso extra estimado de Base UI + Tailwind: 25–40 KB gzip (se mide en el PR). |
| 4 | **Legible** | Cuerpo a 16 px en móvil y 14 px en escritorio, contraste AA (la mayoría AAA), cifras con dígitos tabulares. |
| 5 | **Sobrio con identidad** | Teal = acción y marca (botón principal, barra lateral). Ámbar = foco e indicador de «estás aquí». Los estados usan sus colores (badges). El resto es arena/neutro. |
| 6 | **Nunca solo color** | Todo estado lleva texto (y, si cabe, punto o icono). |
| 7 | **Bilingüe sin romperse** | Nada de anchos fijos en botones, badges o segmentados; utilidades lógicas (`ms-*`, `me-*`, `text-start`). |

---

## 2. Arquitectura de tokens **[Sustituye a v0.1]**

| Capa | Dónde | Ejemplo | Quién la usa |
|---|---|---|---|
| **Valores** | `tokens.css` §1–3 (`:root` y bloques oscuros) | `--primary: #0f766e` | Los bloques de tema. Mismo nombre en claro y oscuro. |
| **Puente Tailwind** | `tokens.css` §5 (`@theme inline`, `@custom-variant dark`) | `--color-primary: var(--primary)` | Genera utilidades: `bg-primary`, `text-muted-foreground`, `rounded-xl`, `h-control`. |
| ~~Alias v0.1~~ | **Retirados en v0.3** | `--color-text: var(--foreground)` | La fase 6 (PR #26) dejó la app sin código que los use. El bloque se movió a [`prototypes/legacy-aliases.css`](prototypes/legacy-aliases.css), que solo cargan los prototipos de los Sprints 1 y 2 para seguir viéndose como se aprobaron. **No se copia a `cuartico-web`.** |

**Temas** (detalle de conmutación en §7.12):
- Claro por defecto. Sin elección guardada, sigue `prefers-color-scheme` (bloque `@media` de `tokens.css`).
- Con elección guardada: `<html data-theme="light">` o `<html data-theme="dark">`. El atributo va **solo en `<html>`**.
- El bloque oscuro está duplicado (media query + atributo): **al cambiar uno, cambiar el otro**.

**Uso en React (Forja-Front)**
```css
/* src/styles/index.css — único CSS importado en main.tsx (desde la fase 6: con Preflight, sin global.css) */
@layer theme, base, components, utilities;
@import "tailwindcss/theme.css" layer(theme);
@import "tailwindcss/preflight.css" layer(base);
@import "./tokens.css";                  /* copia de docs/design/tokens.css; SIN capa: @custom-variant no admite estar dentro de @layer */
@import "tailwindcss/utilities.css" layer(utilities);

@layer base {
  /* … las reglas que ya existen desde la fase 6 (PR #26): body y :focus-visible. NO se borran. */

  /* v0.3 (A): se AÑADE esta regla al mismo bloque. Nada enfocado queda bajo una barra fija (§5.1) */
  html { scroll-padding-top: var(--scroll-padding-top); scroll-padding-bottom: var(--scroll-padding-bottom); }
}
```
- Ojo: el `@layer base` de arriba **ya existe** en `index.css`, con las reglas de `body` (fondo, color, fuente, alto mínimo) y `:focus-visible` (anillo `ring`). El ejemplo solo muestra lo que se añade; no sustituye el bloque.
```tsx
<button className="h-control rounded-md bg-primary px-4 text-control font-medium text-primary-foreground hover:bg-primary-hover">
```
- Con tokens no hace falta `dark:` casi nunca: los colores cambian solos. Si hace falta, `dark:` cubre «oscuro elegido» y «oscuro automático».
- A confirmar en el spike (fase 0): que `@theme inline` acepte `var()` en `--shadow-*` y `--spacing-*`. Plan B: `shadow-(--elevation-sm)` y `h-(--control-height)`.
- Justificación: los nombres de shadcn hacen que un componente copiado con `npx shadcn add` funcione con nuestra paleta sin editar clases de color.

---

## 3. Color (propuesta B) **[Sustituye a v0.1]**

Contraste WCAG 2.x calculado con la luminancia relativa. AA: **4.5:1** texto normal, **3:1** texto grande, bordes de
controles e indicadores de foco (1.4.11). Valores contra `card` salvo «bg» (= sobre `background`).

### 3.1 Superficies y texto

| Token | Claro | Oscuro | Contraste | Por qué |
|---|---|---|---|---|
| `background` | `#faf8f5` arena | `#171412` | — | Fondo cálido: las tarjetas blancas se separan sin sombras fuertes. Si amarillea en pantallas baratas: `#f8fafc`. |
| `card` / `popover` | `#ffffff` | `#221e1b` | — | Superficie de trabajo: tarjetas, tablas, menús, diálogos, toasts. |
| `foreground` | `#1c1917` | `#f5f0e8` | 17.5 (16.5 bg) · 14.6 (16.2 bg) | Casi negro cálido / marfil: máximo contraste sin brillo agresivo. |
| `muted` | `#f3efe9` | `#2e2925` | foreground encima 15.3 · 12.7 | Cabecera de lista, stats, skeleton, pista del segmentado. |
| `muted-foreground` | `#57534e` | `#b5ada3` | 7.63 (6.66 sobre muted, 7.20 bg) · 7.46 (6.49 sobre muted) | Ayudas, metadatos, cabeceras de tabla. |
| `accent` | `#fdf3e1` | `#33291f` | muted-foreground encima 6.93 · 6.41 | Hover de botón outline/ghost e ítem de menú: cálido, distinto de la selección. |
| `secondary` / `-hover` | `#f3efe9` / `#ebe4da` | `#2e2925` / `#3a332d` | foreground 15.3 / 13.9 · 12.7 | Botón secundario relleno (poco uso). |
| `border` | `#e7e1d8` | `#38322c` | decorativo | Divisores y contorno de tarjetas: no transmiten información. |
| `input` | `#8f877d` | `#7a7269` | **3.54** (3.34 bg) · **3.50** (3.88 bg) | Borde de campos ≥ 3:1: se ve dónde escribir (shadcn trae ~1.3:1, no lo usamos). |

### 3.2 Marca, acción y foco

| Token | Claro | Oscuro | Contraste | Por qué |
|---|---|---|---|---|
| `primary` / `-foreground` | `#0f766e` / `#ffffff` | `#2dd4bf` / `#042f2e` | **5.47** · **7.77** | Teal de marca (aprobado 2026-11-05): la única mancha de color fuerte de cada vista = la acción principal. |
| `primary-hover` | `#115e59` | `#5eead4` | 7.58 · 9.78 | Oscurece en claro, aclara en oscuro: se nota sin depender del matiz. |
| `primary` como texto (enlaces) | — | — | 5.47 (5.16 bg) · 8.89 | Enlaces en `primary`, **siempre subrayados**. |
| `destructive` / `-foreground` | `#b91c1c` / `#ffffff` | `#f87171` / `#450a0a` | **6.47** · **5.84** | Rojo solo para borrar/anular. También es el color del texto de error: 6.47 (6.10 bg) · 5.98. |
| `destructive-hover` | `#991b1b` | `#fca5a5` | 8.31 · ≥ 7 | ídem hover. |
| `ring` | `#b45309` ámbar | `#fcd34d` | **5.02** (4.74 bg) · **11.5** | Foco de teclado: un anillo teal no se distinguiría del botón teal. |
| `brand-subtle` / `-foreground` | `#ccfbf1` / `#115e59` | `#042f2e` / `#5eead4` | 6.73 · 9.8 | Píldora activa de la barra inferior, badge «N variantes», chips del generador. |

### 3.3 Barra lateral y barra superior móvil

| Token | Claro | Oscuro | Contraste | Por qué |
|---|---|---|---|---|
| `sidebar` / `sidebar-foreground` | `#134e4a` / `#f0fdfa` | `#102624` / `#f0fdfa` | 9.09 · 15.2 | La barra teal fija «dónde estoy»; la barra superior móvil usa la misma superficie. |
| `sidebar-muted-foreground` | `#99f6e4` | `#99f6e4` | 7.5 · 12.6 | Iconos de navegación, rol del usuario, etiquetas de grupo. |
| `sidebar-accent` / `-foreground` | `#1f625d` / `#ffffff` | `#1b3b38` / `#ffffff` | 6.8 · 11.6 | Ítem activo y hover. |
| `sidebar-primary` | `#fbbf24` | `#fbbf24` | 5.68 · 9.5 | Indicador ámbar de 3 px del ítem activo y acento del logo. |
| `sidebar-ring` | `#fbbf24` | `#fcd34d` | 5.68 · 11.0 | Foco sobre teal oscuro (el `ring` ámbar oscuro no llegaría a 3:1 ahí). |
| `sidebar-border` | `#1f625d` | `#1b3b38` | decorativo | Separador del pie de la barra. |

### 3.4 Estados (badges, alertas, toasts)

Cada estado tiene `-bg` (fondo suave) y `-fg` (texto sobre ese fondo y sobre `card`). **[Sustituye a v0.1: `-text` y `-on-bg` se unen en `-fg`; `accent` pasa a `transit`]**

| Estado | Claro `-bg` + `-fg` | Oscuro `-bg` + `-fg` | Uso |
|---|---|---|---|
| `success` | `#dcfce7` + `#166534` **6.49** | `#052e16` + `#86efac` **10.6** | Activo, Pagado, Entregado, guardado |
| `warning` | `#fef3c7` + `#92400e` **6.37** | `#451a03` + `#fcd34d` **10.4** | Pendiente, Pago parcial, Stock bajo |
| `danger` | `#fee2e2` + `#991b1b` **6.80** | `#450a0a` + `#fca5a5` **8.5** | Sin pagar, Sin stock, alertas de error |
| `info` | `#dbeafe` + `#1e40af` **7.15** | `#172554` + `#93c5fd` **8.15** | Confirmado, avisos neutros |
| `transit` | `#ede9fe` + `#5b21b6` **7.57** | `#2e1065` + `#c4b5fd` **8.26** | En camino. Renombrado: `accent` en shadcn es el color de hover. |
| `neutral` | `#efe9e1` + `#44403c` **8.52** | `#2e2925` + `#e7e0d6` **11.0** | Inactivo, Cancelado, borrador |

### 3.5 Combinaciones nuevas de v0.3 **[Nuevo]**

Sin colores nuevos: solo combinaciones de tokens que el mockup 2026 usa por primera vez ([mockup-2026.md §4](mockup-2026.md#4-contrastes-nuevos-wcag-2x)).

| Combinación | Claro | Oscuro | Uso | Cuándo |
|---|---|---|---|---|
| `destructive` sobre `card` (borde de 2 px y enlaces) | 6.47 | 5.98 | Resumen de errores (§7.16) | (A) |
| `foreground` sobre `muted` | 15.3 | 12.7 | Chips de filtros activos (§7.17) | (A) |
| `foreground` / `muted-foreground` sobre `brand-subtle` | ≥ 15 / 6.77 | ≥ 13 / ≈ 6.7 | Fila o tarjeta seleccionada (también lleva la casilla marcada) | (B) |
| `sidebar-foreground` sobre `sidebar` | 9.09 | 15.2 | Barra de acciones masivas (§7.18) | (B) |
| `primary` sobre `card` (objeto gráfico) | 5.47 | ≥ 9 | Barras del gráfico del dashboard (§7.21) | (B) |
| `warning-fg` / `danger-fg` sobre `card` (iconos) | 6.37 / ≈ 7.6 | 10.4 / 8.5 | Iconos de stock y «hace 3 días» | (B) |

---

## 4. Tipografía **[Sustituye a v0.1: tamaños por densidad y peso de títulos]**

- **Fuentes del sistema** (`--font-family-base`, en Tailwind `font-sans`): 0 KB y render inmediato.
- **Cifras**: `tabular-nums` en tablas, importes y stock. Importes siempre con moneda (`1 250,00 CUP`, `12.50 USD`) vía `Intl.NumberFormat`; a la derecha en tablas.

| Uso | Móvil (< 768) | Escritorio (≥ 768) | Peso | Clase orientativa |
|---|---|---|---|---|
| Título de página (`h1`) | 24 px | 24 px | 700 | `text-2xl font-bold`. **Excepción**: en las páginas que son solo un estado (403 «Sin acceso», 404) el `h1` es el título del estado, a 16 px / 600 (§7.14). |
| Título de tarjeta (`h2`) | 17 px | 17 px | 700 | `text-[1.0625rem] font-bold` |
| Subsección dentro de una tarjeta (`h3`) | 15 px | 15 px | 700 | `text-[0.9375rem] font-bold` (p. ej. «Stock y costo» dentro de «Inventario», §7.4) |
| Título de diálogo/hoja | 18 px | 18 px | 700 | `text-lg font-bold` |
| Cuerpo, inputs, botones, segmentado | **16 px** | **14 px** | 400 / 500 | `text-control` |
| Tabla, ayudas, errores, toasts | 14 px | 14 px | 400 / 500 | `text-sm` |
| Badges, subtítulo de celda (SKU) | 13 px | 13 px | 500 | `text-[0.8125rem]` |
| Metadatos no esenciales (auditoría) | 12 px | 12 px | 400 | `text-xs`. Nunca errores. |

Títulos en 700 (`--heading-weight`): en B dan presencia sin fuente propia. Interlineado 1.5 texto / 1.25 títulos.

**Letra de botones, inputs y selects** (v0.3, visto bueno a la fase 6, PR #26): **16 px en móvil y 14 px en escritorio** (`text-control`), como dice la tabla. Hasta la fase 5 salían a 13,3 px: sin Preflight, el navegador aplica a los controles de formulario su propia fuente (`font: 13.333px …`) y no heredan la del documento. Con Preflight heredan, y `text-control` fija el tamaño. Esto es lo que siempre pidió el design system, así que no es un cambio de diseño, sino la corrección de un bug.
Por qué importa: a 13,3 px iOS hace zoom al enfocar un input en móvil, y en escritorio el texto del botón quedaba más pequeño que el de la tabla.
El nivel del encabezado (`h1`, `h2`…) lo marca la estructura de la página, y el tamaño, el papel visual: por eso un `h1` puede medir 16 px en una página de estado.

---

## 5. Espaciado, densidad, radios, sombras, capas **[Sustituye a v0.1: densidad, radios y sombras]**

**Espaciado**: escala de Tailwind (base 4 px, `p-4` = 16 px), la misma que v0.1 (`--space-*` queda como alias).

| Contexto | Móvil | Escritorio |
|---|---|---|
| Margen de página | 16 px (`p-4`) | 32 px (`md:p-8`) |
| Separación entre bloques | 16 px | 16–20 px |
| Padding de tarjeta | 16 px | 20 × 24 px (`md:px-6 md:py-5`) |
| Separación entre campos | 16 px | 20 px |

**Densidad** (aprobada 2026-11-13). Un solo punto de corte, `md` = 768 px, en `tokens.css`:

| Token | < 768 px | ≥ 768 px | Utilidad |
|---|---|---|---|
| `--control-height` | 44 px | 40 px | `h-control`, `size-control` |
| `--control-height-sm` | 44 px | 32 px | `h-control-sm` (acciones de fila, cerrar toast) |
| `--control-font-size` | 16 px | 14 px | `text-control` |

Por qué: en móvil se mantiene el objetivo táctil y los 16 px que evitan el zoom de iOS; en escritorio caben más filas.
Riesgo: un iPad (≥ 768 px, táctil) recibe 40 px; sigue por encima del mínimo AA (24 px, WCAG 2.5.8).

**Radios** (`--radius` = 12 px): `rounded-sm` 8 px (tags, ítems de menú) · `rounded-md` 10 px (botones, inputs, menús) ·
`rounded-lg` 12 px (toasts, listas internas) · `rounded-xl` 16 px (tarjetas, diálogos, hoja inferior) · `rounded-full` (badges, avatares, chips).
Por qué: más redondo que v0.1 = más cálido; los badges en píldora se distinguen de los botones a simple vista.

**Sombras** (cálidas en claro, `rgb(68 52 34 / …)`; negras en oscuro): `shadow-xs` botones e inputs · `shadow-sm` tarjetas ·
`shadow-md` menús · `shadow-lg` diálogos, hoja inferior y toasts. Por qué: una sombra gris fría sobre arena se ve sucia.

**Capas** (sin cambios): sticky 10 · nav 20 · overlay 40 · modal 50 · toast 60. La barra inferior y el botón flotante «Nuevo» van en `nav`; los menús «⋯» y las hojas, en `modal`; los tooltips, en `toast`.
El toast queda **por encima de todo**, también de la barra inferior y de un diálogo abierto (v0.2.2, decidido tras la fase 4): así se ve el error de una acción confirmada en un diálogo, y como en móvil el toast se coloca por encima de la barra y del botón flotante (§7.9), no los tapa. **Movimiento** (sin cambios): 120–200 ms, 0 con `prefers-reduced-motion`.
**Breakpoints** (sin cambios, = Tailwind): móvil < 768 (`md`) · tablet 768–1023 · escritorio ≥ 1024 (`lg`).

### 5.1 Scroll-padding bajo las barras fijas **[Nuevo v0.3] (A)**

Al tabular, al pulsar un enlace del resumen de errores o al volver de un diálogo, el navegador desplaza la página para enseñar lo enfocado. Sin `scroll-padding`, ese elemento puede quedar **debajo** de la barra superior, de la barra inferior, del botón flotante «Nuevo» o de la cabecera fija de la tabla. WCAG 2.2 lo pide (2.4.11 *Focus Not Obscured*, AA).

| Token (`tokens.css` §1) | < 768 px | ≥ 768 px | Qué cubre |
|---|---|---|---|
| `--scroll-padding-top` | `calc(var(--layout-topbar-height) + 1rem)` = 72 px | 3.75rem = 60 px | Móvil: barra superior de 56 px. Escritorio: cabecera fija de la tabla de 44 px (§7.5). Más 16 px de aire. |
| `--scroll-padding-bottom` | `calc(var(--layout-bottomnav-height) + 5.5rem + env(safe-area-inset-bottom))` = 152 px + área segura | 1rem = 16 px | Móvil: barra inferior de 64 px + botón flotante «Nuevo» (56 px + 16 px de separación) + 16 px. |

- Regla, una sola vez, en `@layer base` de `index.css`: `html { scroll-padding-top: var(--scroll-padding-top); scroll-padding-bottom: var(--scroll-padding-bottom); }`. Lo que hace scroll es el documento (la barra superior es `sticky`), no un `<main>` con scroll propio. Si eso cambiara, la regla pasa a ese contenedor.
- Los valores son fijos por ancho, no por pantalla. En las páginas sin botón flotante o sin tabla sobran unos píxeles de margen, y no pasa nada: solo cambia dónde se detiene el desplazamiento. Por qué así: sin JavaScript ni `:has()`, que falla en los Android viejos.
- Si un día hay más barras fijas (la barra de acciones masivas de §7.18), se suma su altura aquí.
- Cómo se prueba: a 360 px, en el formulario de producto, tabular hasta el último campo y pulsar cada enlace del resumen de errores. En escritorio, tabular por los enlaces de la tabla con la cabecera fija. Nada enfocado queda tapado.

---

## 6. Estados de interacción **[Sustituye a v0.1: foco y deshabilitado]**

| Estado | Regla | Por qué |
|---|---|---|
| **Hover** | Botón principal `primary-hover`; outline/ghost/ítem de menú `accent`; fila de tabla `muted/50`. Solo con `@media (hover: hover)` (en Tailwind v4 `hover:` ya lo hace). | Feedback sin estados «pegados» en táctil. |
| **Foco (botones, enlaces)** | `focus-visible:outline-2 outline-offset-2 outline-ring`. Sobre la barra teal: `outline-sidebar-ring`. **Nunca** el `ring-ring/50` de shadcn (no llega a 3:1). | Visible con teclado y sobre cualquier superficie. |
| **Foco (input, select)** | Borde `ring` + anillo interior de 1 px `ring` (2 px sólidos) + halo `ring/20` de 3 px. | El halo suaviza; los 2 px sólidos cumplen 1.4.11. |
| **Activo / pulsado** | Mismo color que hover, sin desplazamiento. | Confirma el toque. |
| **Seleccionado** | Segmentado: fondo `card` + `shadow-xs` sobre la pista `muted`, texto `foreground` (no seleccionado: `muted-foreground`). | Se lee como «pestaña elegida» sin color de marca. |
| **Deshabilitado** | Botones `opacity-55`, `cursor-not-allowed`, sin sombra. Inputs: fondo `muted`, borde `border`. `disabled` o `aria-disabled="true"` si debe explicarse. | Exento de contraste, pero legible. |
| **Cargando** | El botón conserva el ancho, spinner + texto («Guardando…»), `aria-busy="true"`, deshabilitado. | Evita doble envío con red lenta. |
| **Error** | Borde `destructive` + anillo 1 px, mensaje `text-destructive` 14 px 500 con icono, `aria-invalid` + `aria-describedby`. **v0.3 (A)**: el mensaje va **encima** del input (entre la ayuda y el campo), no debajo, y solo aparece al enviar (§7.2). | Se ve, se lee y se anuncia. Encima, porque en móvil el teclado tapa lo que hay debajo del campo enfocado (patrón GOV.UK). |

---

## 7. Componentes base

Componentes de shadcn/ui (base **Base UI**) copiados al repo. Al copiarlos: sustituir los textos fijos en inglés por `t()`
(ADR-004) y revisar foco y bordes (§6). Los nombres de props los fija Forja-Front.

### 7.1 Botón (`Button`) **[Sustituye a v0.1]**

| Variante | Uso | Estilo |
|---|---|---|
| `default` | **Una** acción principal por vista (Nuevo producto, Guardar producto) | `bg-primary text-primary-foreground shadow-xs`, hover `primary-hover` |
| `outline` | Alternativas (Cancelar, Editar en tarjeta, Añadir variantes). Sustituye al `secondary` de v0.1. | `bg-card border-border shadow-xs`, hover `accent` |
| `secondary` | Relleno suave, poco uso | `bg-secondary`, hover `secondary-hover` |
| `ghost` | Terciarias e iconos (⋯, mostrar contraseña §7.15, sol/luna) | Sin fondo; hover `accent` (en la barra teal: `sidebar-accent`) |
| `destructive` | Eliminar/anular, solo dentro de una confirmación | `bg-destructive text-destructive-foreground` |
| `link` | Navegación en línea | `text-primary underline` |

- Tamaños: `default` = `h-control` (44/40 px) · `sm` = `h-control-sm` (44/32 px) · `icon` = `size-control` · `icon-sm` = `size-control-sm`.
- Radio `rounded-md`, padding 16 px (12 px en `sm`), peso 500, ancho automático (crece con el inglés), icono 16 px a la izquierda.
- Botón solo icono: `aria-label` traducido obligatorio.
- El borde del `outline` es decorativo (`border`): el texto identifica el botón (1.4.11 no lo exige) y un borde fuerte competiría con los inputs.
- Orden: escritorio [Secundario] [Principal] a la derecha; móvil a ancho completo, principal arriba.

### 7.2 Input, Label y Field **[Sustituye a v0.1: medidas y foco]**

- Orden **(v0.3, A)**: etiqueta visible (`Label`, 14 px, 500) → ayuda (`muted-foreground`, 14 px) → error (si lo hay) → input. Nunca placeholder como etiqueta.
  Antes la ayuda y el error iban debajo del input. Por qué el cambio: en móvil el teclado y el autocompletado tapan lo que queda bajo el campo enfocado, y así se lee qué pide el campo antes de escribir. `aria-describedby` apunta a la ayuda y al error.
- `h-control`, `text-control`, `rounded-md`, borde `input`, fondo `card`, `shadow-xs`. Foco y error según §6.
- «(obligatorio)» / «(opcional)» en texto tras la etiqueta, en `muted-foreground` 400.
- Importes `inputmode="decimal"` con sufijo de moneda; cantidades `inputmode="numeric"`; sufijo de unidad (`kg`) visible.
- **Validación (v0.3, decisión D1, A): solo al enviar.** Sustituye a «al salir del campo y al enviar».
  - React Hook Form con `mode: "onSubmit"` y `reValidateMode: "onSubmit"`. Los errores no se borran mientras se escribe: se recalculan en el siguiente envío.
    Por qué: el error no salta mientras la persona todavía está escribiendo, y no aparece y desaparece con cada tecla en un móvil lento.
  - Al enviar con errores: **resumen de errores** arriba del formulario, que recibe el foco (§7.16), y el título del documento empieza por «Error: ». Si el formulario tiene **un solo campo que pueda fallar** (renombrar una categoría, una fila de variante), no hay resumen: el foco va directamente a ese campo y su mensaje se anuncia.
  - **Mensajes concretos**, que dicen cómo arreglarlo: «Escribe el nombre del producto.», «Elige una categoría.». El genérico `validation.required` («Este campo es obligatorio.») queda solo como último recurso. Por qué: en el resumen se leen los mensajes sin el campo al lado, y tres «Este campo es obligatorio.» seguidos no dicen nada. Textos en [copy.md §12](copy.md#12-mockup-2026-v03--aprobado-2026-12-16).
  - Los errores de la API (400/409) siguen como en §7.14: al campo si se puede (y entonces también entran en el resumen); si no, `Alert` `danger` arriba.
  - **Login**: ya validaba solo al enviar. Con D1 deja de haber diferencia entre el código y esta sección (duda d de la fase 6). Tiene dos campos, así que lleva el resumen como el resto.

### 7.3 Select **[Sin cambios en el criterio]**

`<select>` nativo con el estilo del input (flecha SVG en `background-image`). El Select de Base UI solo si hace falta búsqueda
(futuro combobox). Por qué: en móvil abre el selector del sistema, es accesible y no pesa.

### 7.4 Tarjeta (`Card`) **[Nuevo]**

`bg-card border border-border rounded-xl shadow-sm`. Cabecera (título 17 px 700 + descripción `muted-foreground` 14 px),
contenido y pie. Padding 16 px en móvil, 20 × 24 px en escritorio. Los formularios se dividen en tarjetas por sección
(Datos del producto, Inventario, Tallas y colores, Estado). Por qué: agrupa sin líneas y deja respirar el fondo arena.

- **Subsección dentro de una tarjeta** (v0.2.2, se queda así tras la fase 4): un bloque de solo lectura que pertenece al tema de la tarjeta va **dentro** de ella, con un `h3` de 15 px / 700 (§4), y no en una tarjeta propia. Caso real: «Stock y costo» (físico, reservado, disponible y costo promedio, en casillas `bg-muted` + nota con candado) dentro de «Inventario», debajo del SKU y del stock mínimo.
  Por qué: SKU, mínimo y stock son el mismo tema, y una quinta tarjeta alargaría el formulario en móvil sin aportar nada. En un producto con variantes, el total va igual dentro de «Tallas y colores» (con `h3` oculto).

### 7.5 Tabla / listado **[Sustituye a v0.1]**

- **Escritorio (≥ 768 px)**: `<table>` semántica **dentro de una `Card`**. Cabecera 44 px, 14 px 500 `muted-foreground`, divisor `border`.
  Celdas 14 px; hover `muted/50`. Números a la derecha con `tabular-nums`. Primera columna: nombre (enlace, 500) + subtítulo 13 px (SKU o badge «N variantes»).
  - **Fila de 48 px (v0.3, decisión D3, A)**: `td` con `height: 3rem` y padding **4 × 16 px** (antes 12 × 16, que daba unos 56 px). Caben las dos líneas (nombre a 14 px / 1.5 + subtítulo a 13 px / 1.35 ≈ 38 px) y el botón de fila de 32 px. Es una altura mínima, no un recorte: si el subtítulo se parte (ruta de categoría larga entre 768 y 1023 px, o en inglés), la fila crece. **Sin selector de densidad**: se añadiría solo si alguien lo pide.
    Por qué: unas 3 filas más por pantalla en un portátil, sin bajar del objetivo de 32 px de la acción de fila (Carbon usa 48 px para filas de dos líneas).
  - **Cabecera fija (v0.3, A)**: `th` con `position: sticky; top: 0; z-index: var(--z-sticky)` (10) y fondo `card` (si no, las filas se ven a través). La `Card` que envuelve la tabla pasa de `overflow: hidden` a **`overflow: clip`**: `hidden` crea un contenedor de scroll y `sticky` deja de funcionar. Si la tabla necesita scroll horizontal (tablet estrecha), el contenedor de scroll es otro `div` interno y la cabecera fija se pierde solo en ese caso.
    `top: 0` porque en ≥ 768 px no hay barra superior. El `--scroll-padding-top` de 60 px (§5.1) evita que una fila enfocada quede bajo esta cabecera.
    Por qué: en un listado de 20 filas se pierde de vista qué columna es «Disponible» y cuál «Precio».
  Categoría: columna propia desde 1024 px; entre 768 y 1023 px va en el subtítulo, detrás del SKU (`SKU ARR-001 · Alimentos › Granos`).
  Última columna: menú «⋯» (§7.8), o el botón «Editar» directo si el menú solo tendría «Editar» (OPERATOR; ver §7.8, aprobado el 2026-12-08 para la fase 6). Pie de tabla: «Mostrando 1–20 de 134» + paginación.
- **Móvil (< 768 px)**: **lista de tarjetas** (`<ul>` + `<li class="card">`), no la tabla con `display: block`.
  Título arriba a la izquierda, badge de estado arriba a la derecha, **línea secundaria de 13 px `muted-foreground` con SKU (o «N variantes») · ruta de categoría**, `dl` de dos columnas (Precio de referencia, Disponible), pie con «Editar» (outline, ancho flexible) + «⋯» (desde la fase 6, solo si el menú tiene más de una acción; §7.8).
  Por qué: v0.1 dejaba la elección abierta; la lista evita que Safari/VoiceOver pierda la semántica de tabla.
  Por qué la categoría va en la línea del SKU (v0.2.2, se queda así tras la fase 4): son dos metadatos de identificación que se leen juntos, y una línea menos por tarjeta deja ver una tarjeta más en 360 px. Si la ruta es larga, la línea pasa a la siguiente (`overflow-wrap: anywhere`) y no se corta.
- **Contador junto al título** (v0.2.2, se queda así tras la fase 4): píldora `bg-muted text-muted-foreground` de 14 px / 500, `rounded-full`, padding horizontal 10 px, con el total («134 productos», `products.results_*`), a la derecha del `h1` (pasa a la línea siguiente si no cabe).
  No es un badge de estado: no lleva punto ni color de estado. Es `aria-hidden` porque la región `role="status"` del listado ya anuncia el total, y se oculta mientras carga o si hay error.
  Por qué: dice de un vistazo cuánto hay sin bajar al pie, y confirma al instante que un filtro ha hecho efecto. Contraste 6.66:1 sobre `muted`.
- Barra de filtros: búsqueda con icono (ancho completo en móvil), selects nativos (Tipo, Categoría) y filtro de estado segmentado (§7.7). **v0.3 (A)**: debajo, los chips de filtros activos, y en móvil los filtros plegados tras «Filtros (n)» (§7.17).
- **Paginación (v0.3, A)**: en servidor, 20 por página (sin cambios), **sin scroll infinito** (con datos caros carga más de lo que se mira y no deja volver a «la página 3»).
  - **Escritorio**, en el pie de la tarjeta (`border-t`, padding 12 × 16 px, 14 px `muted-foreground`): a la izquierda «Mostrando 1–20 de 134» (`common.pagination`); a la derecha `<nav aria-label="Paginación">` con [‹ Anterior] 1 2 3 … 7 [Siguiente ›]. Botones `ghost` `sm` (32 px), números con `tabular-nums`; la página actual con `aria-current="page"`, fondo `muted`, texto `foreground` 700. Se ven la primera, la última, la actual y sus vecinas; el resto se resume con «…» (no enfocable, `aria-hidden`). Cada número lleva `aria-label` «Página 3». «Anterior» y «Siguiente» se desactivan en los extremos.
  - **Móvil**, bajo la lista: `[‹]  Página 1 de 3  [›]`, botones `outline` `icon` de 44 px con `aria-label` «Página anterior» / «Página siguiente» y el texto centrado en 14 px `muted-foreground`.
  - Con 1 sola página no se muestra la navegación (sí «Mostrando 1–8 de 8» en escritorio).
  - Al cambiar de página: se sube al principio del listado y el foco va al `h1` de la página (`tabindex="-1"`), y la región `role="status"` anuncia «Mostrando 21–40 de 134». Al cambiar un filtro se vuelve a la página 1.
    Por qué el foco al `h1`: si el foco se queda en «Siguiente», al bajar por la página nueva la persona con lector de pantalla empieza por el final.
- Estados: skeleton de 5 filas/tarjetas (`bg-muted`), vacío, error y sin resultados («Limpiar filtros»), en §7.14. Sin cambios en v0.3 (ver §7.14).

### 7.6 Badge **[Sustituye a v0.1]**

Píldora (`rounded-full`), 13 px 500, padding 1 × 8 px, **punto de 6 px** en `currentColor` delante del texto en los de estado. Fondo `-bg`, texto `-fg`.
El texto siempre está: el color es refuerzo.

- **Producto: «Activo» siempre visible** (aprobado 2026-11-13) en la columna Estado de la tabla y arriba a la derecha de la tarjeta móvil:
  `Activo`/`Active` → `success`; `Inactivo`/`Inactive` → `neutral`. Por qué: ver «Activo» confirma el estado en lugar de deducirlo por ausencia.
- «N variantes» y «Tipo: Ropa»: `brand-subtle` sin punto (informativo, no es un estado).
- Variante inactiva dentro del formulario: `neutral` sin punto («Inactiva»).

**Estado del pedido** (mapeo de v0.1, sin cambios salvo `accent` → `transit`)

| Código (API) | Variante | es | en |
|---|---|---|---|
| `PENDING` | `warning` | Pendiente | Pending |
| `CONFIRMED` | `info` | Confirmado | Confirmed |
| `IN_TRANSIT` | `transit` | En camino | In transit |
| `DELIVERED` | `success` | Entregado | Delivered |
| `CANCELLED` | `neutral` | Cancelado | Cancelled |

**Estado del pago**: `UNPAID` `danger` Sin pagar / Unpaid · `PARTIALLY_PAID` `warning` Pago parcial / Partially paid · `PAID` `success` Pagado / Paid.
**Stock**: `Stock bajo`/`Low stock` `warning` · `Sin stock`/`Out of stock` `danger`.

### 7.7 Filtro de estado segmentado **[Nuevo]**

- Base UI **ToggleGroup** de selección única (shadcn `ToggleGroup`; en el código, `SegmentedControl`), etiqueta visible «Estado» asociada (`aria-labelledby`). En la fase 6 pasa a RadioGroup (aprobado el 2026-12-08; ver el último punto).
- Opciones: **Activos · Inactivos · Todos**; por defecto **Activos**. Siempre hay una elegida (no se puede deseleccionar).
- Pista `bg-muted rounded-md p-[3px]`; opciones de ancho igual (grid), texto `text-control` 500 `muted-foreground`; seleccionada `bg-card text-foreground shadow-xs` y `aria-pressed="true"` hasta la fase 5; desde la fase 6, `aria-checked="true"` (ver el último punto).
- Alto: móvil 44 px por opción y ancho completo; escritorio `h-control` en total (opciones de 34 px), ancho según texto.
- Teclado: flechas entre opciones (foco itinerante de Base UI), Espacio/Intro elige. Foco con `outline-ring`.
- Por qué: tres opciones a la vista = un toque menos que un select y el filtro activo se lee sin abrir nada.
- **Semántica: pasa a grupo de radios en la fase 6** (v0.2.2, **aprobado por la supervisión el 2026-12-08**, §14). Hoy (fase 4) son botones con `aria-pressed`: al pulsar la opción ya elegida no pasa nada, pero el lector anuncia «pulsado», que promete que se puede «despulsar». Un filtro con una sola opción posible y que siempre tiene una elegida es, en WAI-ARIA, un grupo de radios.
  Cambio: Base UI **RadioGroup** + **Radio** (`role="radiogroup"` con `aria-labelledby` a «Estado»; cada opción `role="radio"` + `aria-checked`). El aspecto y las medidas no cambian: se ocultan los círculos y la opción marcada usa los mismos estilos que hoy (`data-checked` en lugar de `data-pressed`).
  Teclado: Tab entra en la opción marcada; las flechas mueven **y eligen** (patrón de radios). Cada flecha lanza una petición, pero con 3 opciones el coste es mínimo y React Query cancela las anteriores.
  El lector anuncia «Activos, botón de opción, marcado, 1 de 3». Por qué: dice la verdad sobre cómo se comporta y además da la posición.

### 7.8 Menú «⋯» de fila (`DropdownMenu` = Base UI Menu) **[Nuevo]**

- Disparador: botón `ghost` `icon-sm` (44 px móvil / 32 px escritorio; en la tarjeta móvil, `outline`), icono `Ellipsis`,
  `aria-label` = `products.actions_for` («Acciones de «{{name}}»», aprobada). `aria-haspopup="menu"` y `aria-expanded` los pone Base UI.
- Panel: `bg-popover border rounded-md shadow-md p-1`, mín. 176 px, alineado al borde final del botón; se voltea hacia arriba si no cabe.
- Ítems: icono 16 px + texto; alto 36 px en escritorio, **44 px y 16 px en móvil**; hover/foco `accent`. Separador `border` entre «Editar» y «Desactivar/Activar».
- «Desactivar» no va en rojo (es reversible); abre un `AlertDialog` de confirmación (§7.10). «Activar» actúa directo y avisa con toast.
- Teclado: Intro/Espacio/↓ abre con foco en el primer ítem, flechas recorren, Esc cierra y devuelve el foco al «⋯», Tab cierra.
- Regla: ≤ 3 acciones cortas → menú (también en móvil). Más acciones o acciones con explicación → hoja inferior (§7.11), como `ActionsSheet` en categorías.
- **Un menú nunca tiene un solo ítem** (v0.2.2, cambio para la fase 6, **aprobado por la supervisión el 2026-12-08**, §14). Hoy, con OPERATOR, el «⋯» de la fila de producto solo contiene «Editar» (Desactivar/Activar es solo de ADMIN): son dos toques para una acción, y en la tarjeta móvil repite el botón «Editar» que está justo al lado.
  Cambio, solo cuando el menú tendría únicamente «Editar»:
  - **Móvil**: se quita el «⋯»; queda «Editar» (outline) a todo el ancho del pie de la tarjeta.
  - **Escritorio**: en lugar del «⋯», un enlace con aspecto de botón `ghost` `sm` con icono `Pencil` + «Editar» y el nombre del producto oculto para lectores (`Editar <span class="sr-only">Arroz blanco</span>`, el mismo patrón que la tarjeta móvil y las variantes). Se mantiene la columna de acciones para que el usuario vea la acción aunque no sepa que el nombre también es un enlace.
  - Textos: los existentes (`products.edit`). Para ADMIN no cambia nada.
  Por qué: un toque menos para la acción más frecuente de OPERATOR (principio 1), sin duplicados en la tarjeta.
- **Excepción: acciones visibles en las filas de variantes** (v0.2.2, se queda así tras la fase 4). La lista «Tallas y colores» del formulario muestra dos botones `ghost` `sm` por fila («Editar» y, solo ADMIN, «Desactivar»/«Activar», con icono y el nombre de la variante oculto para lectores), no un «⋯».
  Por qué: es una lista corta de trabajo dentro de una pantalla de edición, donde se edita variante tras variante; con los botones a la vista cada acción cuesta un toque. Desactivar una variante no pide confirmación porque se deshace desde el toast («Deshacer»).
  En móvil los botones se colocan a la derecha de la mini-tarjeta y bajan de línea si no caben («Deactivate» en inglés). La regla del menú sigue valiendo para los **listados** (productos, categorías y los que vengan).
  - **En móvil (< 768 px), siempre apilados** (v0.3, visto bueno a lo que Forja-Front implementó en la fase 6, PR #26, revisado a 360 px). Esto sustituye a «bajan de línea si no caben» de la frase anterior, para que todas las filas se vean iguales. Con ADMIN, «Editar» y «Desactivar»/«Activar» van uno **encima** del otro en la columna derecha de la mini-tarjeta, cada uno de 44 px de alto, con 4 px de separación, alineados al final y **del mismo ancho** (el del más largo), para que formen una columna limpia. «Editar» arriba. Con OPERATOR solo está «Editar», que no cambia.
    Por qué: a 360 px, en fila, empujaban el nombre de la variante a dos o tres líneas, y con «Deactivate» en inglés no cabían. Apilados, el texto de la variante conserva el ancho y cada botón sigue siendo de 44 px. La mini-tarjeta crece unos 48 px, que es aceptable en una lista corta de trabajo.

### 7.9 Toast (componente propio, **sin Sonner**) **[Sustituye a v0.1]**

- Implementación: Toast de Base UI o el `toast.tsx` actual reestilado (lo decide el spike: el que no inyecte `<style>`). **Sonner prohibido** (ADR-004).
- Aspecto: `bg-popover border rounded-lg shadow-lg`, padding 8 × 8 × 8 × 16 px, icono 20 px de color de estado (`success-fg`, `destructive`, `info-fg`) + texto 14 px 500 + botón cerrar `ghost icon-sm` con `aria-label` «Cerrar». Sustituye al borde izquierdo de color de v0.1: el icono lleva el estado con menos ruido.
- Posición: escritorio abajo-derecha (16 px de margen, ancho máx. 352 px); móvil abajo-centro **por encima de la barra inferior y del botón flotante «Nuevo»**: `bottom: calc(var(--layout-bottomnav-height) + 5.5rem + env(safe-area-inset-bottom))`, ancho máx. 340 px. Por qué 5,5 rem y no 16 px: con 16 px el toast tapaba el botón flotante «Nuevo», que es justo lo que se pulsa después de guardar (v0.2.1, aceptado por Lupa en el PR #20).
- Éxito/info: se cierran a los 5 s (pausa con hover o foco). Error: no se cierra solo. Máximo 3 apilados (el más nuevo arriba).
- Región `aria-live="polite"` (éxito/info) y `role="alert"` (error). Puede llevar acción («Deshacer»). Entrada 200 ms desde abajo; 0 con *reduced motion*.

### 7.10 Diálogo (`Dialog`, `AlertDialog` de Base UI) **[Sustituye a v0.1]**

- Escritorio: centrado, ancho máx. 30 rem, `rounded-xl`, `shadow-lg`, fondo `overlay`; título 18 px 700, cuerpo 15 px `muted-foreground`, acciones a la derecha [Cancelar] [Acción].
- Móvil: anclado abajo a ancho completo (esquinas superiores `rounded-xl`), acciones apiladas a ancho completo de 44 px, la principal arriba.
- Foco: al abrir, en «Cancelar» si la acción es destructiva o bloquea uso; en el primer campo si pide datos. Esc cierra; al cerrar, foco al botón que lo abrió.
- Texto concreto y verbo en el botón: «¿Desactivar «Arroz blanco»?» → [Desactivar], nunca «Aceptar».
- CSP: Base UI bloquea el scroll del fondo por CSSOM (permitido). `CSPProvider disableStyleElements` en `App.tsx`.

### 7.11 Hoja inferior móvil (`Drawer` de Base UI) **[Nuevo; sustituye a los `<dialog>` de hoja de v0.1]**

- Uso: «Cuenta» / «Más» (nombre, rol, idioma, cambiar contraseña, cerrar sesión, módulos ocasionales) y hojas de acciones largas (categorías). En < 768 px la abren **dos disparadores**: el avatar de la barra superior y la última pestaña de la barra inferior, que es un botón (no un enlace) y se llama «Cuenta» (icono `UserRound`) para OPERATOR y «Más» (icono `Menu`) para ADMIN, que tiene módulos ocasionales detrás. Los dos abren la misma hoja (v0.2.2, nota de Lupa en el PR #21). **En tablet (768–1023 px) la abre el avatar del pie de la barra contraída**, porque a ese ancho la barra solo tiene iconos y la hoja es el único acceso al nombre, al rol y al cambio de idioma (v0.2.1, aceptado por Lupa en el PR #20). En ≥ 1024 px no se usa: esas opciones viven en el pie de la barra lateral.
- Aspecto: sale de abajo, ancho completo (máx. 32 rem centrado), `bg-popover rounded-t-xl shadow-lg`, asa decorativa de 32 × 4 px `bg-border` centrada arriba, alto máx. 85 svh con scroll interno, `padding-bottom: env(safe-area-inset-bottom)`.
- Cabecera: título visible 18 px 700 + botón cerrar `ghost icon` (44 px, `aria-label` «Cerrar»). Filas de 48 px con icono + texto, separadores `border`; «Cerrar sesión» al final, separada.
- Cierre: botón, Esc, toque en el fondo y deslizar hacia abajo. Foco atrapado; al cerrar vuelve al disparador (avatar o «Más»).
- Por qué Drawer: es el componente de Base UI para hojas (gesto de arrastre incluido) y permite retirar el polyfill de `<dialog>` (ADR-004).

### 7.12 Botón de tema sol / luna **[Nuevo, aprobado por la supervisión 2026-11-26]**

**Comportamiento**
- **Primera vez** (sin elección guardada): la app sigue el modo del dispositivo (`prefers-color-scheme`) y lo sigue en vivo si el dispositivo cambia (p. ej. modo noche automático al anochecer).
- **Al pulsar**: alterna claro ↔ oscuro **al instante** (sin transición de colores: en móviles baratos repintar todo con transición va a tirones) y guarda la elección **en ese navegador** (`localStorage`, clave `cuartico.theme` = `light` | `dark`). Desde entonces ya no sigue al dispositivo.
- No es del usuario sino del navegador: no se guarda en el servidor ni se borra al cerrar sesión. Por qué: es una preferencia del equipo físico (pantalla, luz del local), y así funciona también en el login.
- Sin `localStorage` (navegación privada, bloqueado): la elección vale para la sesión en memoria y no falla nada.
- Volver a «como el dispositivo»: no hay opción en v0.2 (fuera de alcance). Si se pidiera, iría en la hoja «Cuenta» como tercera opción.

**Icono**: muestra **el modo al que vas a cambiar**, igual que dice su etiqueta.

| Tema actual | Icono (`lucide-react`) | `aria-label` (y tooltip en ≥ 768 px) |
|---|---|---|
| Claro | **Luna** (`Moon`) | `theme.toggle_to_dark` «Cambiar a modo oscuro» |
| Oscuro | **Sol** (`Sun`) | `theme.toggle_to_light` «Cambiar a modo claro» |

Por qué: el botón es una acción (verbo) y el estado actual ya se ve en la pantalla entera; si icono y etiqueta dijeran cosas distintas, quien ve y quien usa lector de pantalla recibirían mensajes opuestos.

**Dónde va**

| Ancho | Posición | Tamaño | Colores |
|---|---|---|---|
| Móvil (< 768, probado a 360 px) | **Barra superior**, entre la marca y el avatar «Cuenta»: `[logo Cuartico ……… ☾ (DR)]`. A 360 px sobran ~150 px. | 44 × 44 px (`size-control`), icono 20 px | `text-sidebar-foreground` (9.09 / 15.2), hover `sidebar-accent`, foco `outline-sidebar-ring` |
| Tablet (768–1023, barra contraída a 64 px) | Pie de la barra lateral: avatar, debajo el botón de tema, debajo «Cerrar sesión», todos centrados. | 40 × 40 px, icono 20 px | ídem |
| Escritorio (≥ 1024) | Pie de la barra lateral, **a la derecha de la fila del usuario** (avatar · nombre y rol · ☾), encima de «Cerrar sesión». | 40 × 40 px, icono 20 px | ídem |
| Login (todas) | Debajo de la tarjeta de acceso, en la misma fila que el selector «Idioma». | 44 × 44 px | `text-foreground`, hover `accent`, foco `outline-ring` |

Por qué ahí: en móvil queda a un toque y siempre visible (meterlo en «Cuenta» serían dos); en escritorio se agrupa con
las preferencias del usuario sin competir con la acción principal de la página; en el login porque la preferencia es del
navegador y quien entra de noche no tiene que deslumbrarse primero.

**Accesibilidad**
- `<button type="button">` con `aria-label` que cambia según §tabla; **sin** `aria-pressed` (un botón conmutador no debe cambiar de nombre, y aquí el nombre es la acción: patrón «botón de acción» de WAI-ARIA APG).
- El foco se queda en el botón tras pulsar. Un `role="status"` oculto anuncia el resultado (`theme.dark_on` / `theme.light_on`) porque no todos los lectores releen la etiqueta nueva del botón enfocado.
- Tooltip (Base UI `Tooltip`, 14 px, `bg-foreground text-background`, aparece con hover y con foco) solo en ≥ 768 px; en móvil no hay hover.
- Foco: `outline-2 outline-offset-2` en `sidebar-ring` (barra teal) o `ring` (login). El icono es `aria-hidden`.

**Sin parpadeo y con CSP** (para Forja-Front)
- Un archivo propio `public/theme-init.js` (≈ 200 bytes), cargado en `<head>` con `<script src="/theme-init.js"></script>` **sin `defer`, antes del CSS**,
  pone `data-theme` si hay elección guardada. Debe ser archivo y no script en línea: la CSP `script-src 'self'` prohíbe los en línea. Sin él, quien eligió el tema contrario al de su móvil vería un destello del otro tema en cada carga.
  ```js
  try { var t = localStorage.getItem("cuartico.theme");
        if (t === "light" || t === "dark") document.documentElement.setAttribute("data-theme", t); } catch (e) {}
  ```
- `<meta name="color-scheme" content="light dark">` y `<meta name="theme-color">` con los valores de `--theme-color` (`#134e4a` / `#102624`), uno por `media` de `prefers-color-scheme`; al elegir, el hook de tema actualiza su `content`. Por qué: la barra del navegador móvil (y de la PWA) se funde con la barra superior.

### 7.13 Layout de la aplicación **[Sustituye a v0.1: colores, contraído en tablet y botón de tema]**

```
Escritorio ≥1024px                       Móvil <768px (360 px)
┌───────────────┬────────────────────┐   ┌──────────────────────────┐
│▣ Cuartico     │ Productos  [+ Nuevo]│   │▣ Cuartico         ☾ (DR) │ ← barra superior teal 56px
│▌Inicio        │                    │   ├──────────────────────────┤
│ Productos     │  Contenido         │   │  Contenido               │
│ GESTIÓN       │  (máx. 1280px)     │   │                          │
│ Categorías    │                    │   ├──────────────────────────┤
│───────────────│                    │   │ Inicio  Productos  Más   │ ← barra inferior 64px (card)
│(DR) Daniel  ☾ │                    │   └──────────────────────────┘
│ ⏻ Cerrar sesión│                   │
└───────────────┴────────────────────┘
```
- **Escritorio**: barra lateral `sidebar` de 240 px. Ítem 40 px, 14 px 500, icono `sidebar-muted-foreground`; activo `sidebar-accent` + indicador ámbar de 3 px a la izquierda + `aria-current="page"`. Pie: usuario + botón de tema + «Cerrar sesión».
- **Tablet (768–1023)**: barra contraída a 64 px, solo iconos con tooltip; el pie apila avatar (botón que abre la hoja «Cuenta», §7.11), tema y cerrar sesión.
- **Móvil**: barra superior `sidebar` de 56 px (logo, botón de tema, avatar → hoja «Cuenta») y barra inferior `card` con borde superior: ítems icono + texto 12 px, activo con píldora `brand-subtle` de 56 × 30 px detrás del icono, texto `foreground` 600.
- Navegación móvil (decisión de v0.1, sin cambios): barra inferior + «Más»; Sprint 1–3: Inicio · Productos · Cuenta/Más.
- «Saltar al contenido» como primer enfocable; área segura de iOS en la barra inferior.

### 7.14 Estado vacío, carga y error **[Sin cambios en el criterio; cambia el aspecto]**

- **Vacío**: dentro de una `Card`, centrado: icono lineal 40 px `muted-foreground`, título 16 px 600, frase 14 px y la acción para salir del vacío (botón `outline`). En el código es el componente `EmptyState`.
  - El título es `h2` si el estado va dentro de una página con su propio `h1` (listado vacío, sin resultados), y **`h1`** si el estado es la página entera (403 «Sin acceso», 404). En ambos casos mide **16 px / 600**: es la excepción anotada en §4 (v0.2.2, se queda así tras la fase 3, como propuso Lupa).
    Por qué: el estado es un mensaje dentro de una tarjeta y no la cabecera de una página; a 24 px «Sin acceso» gritaría, y todos los estados se verían distintos según dónde aparezcan.
  - La acción va en `outline` **incluso cuando es «Nuevo producto»** (v0.2.2, se queda así tras la fase 4). Por qué: en escritorio el botón principal «Nuevo producto» ya está arriba, junto al título, y en móvil está el botón flotante. Un segundo botón `default` rompería la regla de una sola acción principal por vista (§7.1), y el teal llamaría la atención hacia dos sitios a la vez.
- **Carga**: skeleton `bg-muted` con la forma de filas/tarjetas (pulso de opacidad, 0 con *reduced motion*). A los 10 s: «Está tardando más de lo normal. Revisa tu conexión.» En acciones: spinner en el botón.
- **Error al cargar**: icono + título + `detail` de la API + [Reintentar]. **Sin conexión / servidor despertando**: `Alert` (`warning-bg` / `info-bg`, `rounded-lg`, icono + título + texto), persistente arriba del contenido.
- **Errores de formulario de la API (400/409)**: al campo si se puede; si no, `Alert` `danger` arriba del formulario.
- **v0.3: lo que cambia y lo que no** (mockup 2026, filas 11 y 12):
  - **(A) Nada cambia en el aspecto ni en los textos** de estos estados. El mockup confirma lo que ya hay: tres vacíos distintos (primer uso con la acción para empezar, sin resultados con «Limpiar filtros» y error con «Código para soporte» y «Reintentar»), el estado **sustituye** a la tabla o la lista, nunca se muestra «Sin resultados» mientras carga, y el aviso de los 10 s. Solo hay que comprobar tres cosas al hacer el PR de seguimiento:
    1. En «sin resultados» se siguen viendo la barra de filtros y los chips (§7.17), para poder quitar uno solo en lugar de todos.
    2. En «primer uso» no se muestran ni los filtros, ni los chips, ni la paginación (ya pasa hoy con los filtros).
    3. Durante la carga y en el error no se muestran la paginación ni el contador junto al título.
  - **(B) Error y reintento por módulo** (dashboard, HU-10): si falla un módulo, solo ese módulo muestra su error y «Reintentar», y el resto de la página sigue visible. Al reintentar, **spinner en el botón** del módulo, no un skeleton de toda la página. Ver §7.21.

### 7.15 Campo de contraseña con botón mostrar / ocultar **[Nuevo v0.2.2; aprobado por la supervisión para la fase 6]**

Sustituye al botón de texto «Mostrar»/«Ocultar» del login (fases 1–5). Se usará igual en «Cambiar contraseña» cuando se migre.

| Estado | Icono (`lucide-react`, 20 px) | `aria-label` y tooltip (= lo que hará al pulsar) |
|---|---|---|
| Contraseña oculta (`type="password"`) | Ojo (`Eye`) | `login.show_password` «Mostrar contraseña» / "Show password" |
| Contraseña visible (`type="text"`) | Ojo tachado (`EyeOff`) | `login.hide_password` «Ocultar contraseña» / "Hide password" |

- **Botón**: `<button type="button">` de **44 × 44 px en todos los anchos**, dentro del campo y pegado al borde final (`absolute inset-y-0 end-0`), con `aria-controls` apuntando al input. El icono es `aria-hidden`.
- **Sin `aria-pressed`** (aprobado por la supervisión el 2026-12-08, §14): la etiqueta cambia y nombra la acción, como el botón de tema (§7.12). Juntar una etiqueta que cambia con `aria-pressed` haría que algunos lectores dijeran «Ocultar contraseña, pulsado», que es una doble negación. El código actual (fases 1–5) lleva `aria-pressed`: en la fase 6 se quita.
- **Campo**: el input deja sitio al botón (`pe-12`) y en el login mide **44 px también en escritorio** (`h-11`, como el botón «Entrar», que ya mide 44 px). Por qué: un botón de 44 px no cabe en un campo de 40 px. El login es una pantalla suelta y de un solo uso, así que la excepción a la densidad (§5) no cuesta filas.
- **Colores**: icono en `muted-foreground` (7.63:1 sobre `card`, ≥ 3:1 para iconos según 1.4.11). Con hover, `foreground`. **Sin fondo de hover**: un fondo `accent` taparía el borde del input por el lado derecho.
- **Foco**: `outline-2 outline-ring` hacia dentro (`-outline-offset-4`), para que no se confunda con el anillo de foco del propio campo.
- **Tooltip** (Base UI `Tooltip`, §7.12) solo en ≥ 768 px, con hover o foco y el mismo texto que el `aria-label`. En móvil no hay tooltip.
- Al pulsar, el foco se queda en el botón, el cursor no salta y lo escrito no se borra. Al enviar con error de credenciales se vacía la contraseña (como hoy) y **vuelve a ocultarse** (cambio nuevo de la fase 6; hoy se queda visible si lo estaba), para que la siguiente no quede a la vista por descuido.
- Por qué icono y no texto: es el patrón que todo el mundo conoce de su móvil, ocupa un ancho fijo (el inglés no lo descoloca) y deja más sitio para escribir. Lo que el texto aportaba lo cubren el `aria-label` y el tooltip.

### 7.16 Resumen de errores (`ErrorSummary`) **[Nuevo v0.3, decisión D1] (A)**

Aparece al enviar un formulario con errores (§7.2). Patrón GOV.UK *Error summary*. Referencia: pantalla «Formulario» de [`mockup-2026.html`](prototypes/mockup-2026.html).

- **Dónde**: arriba del formulario, debajo del `h1` y de las migas, antes de la primera tarjeta. En móvil, igual (ancho completo).
- **Aspecto**: `bg-card`, **borde de 2 px `destructive`**, `rounded-lg`, padding 16 × 20 px, separación interna 8 px. Título `h2` 17 px 700 con icono `CircleAlert` 20 px en `destructive`: «Hay 3 problemas que corregir». Debajo, lista (`<ul>`, viñetas) con un enlace por error: el **mismo texto** que el mensaje del campo, en `destructive` 500, subrayado.
  Por qué borde y no fondo rojo: un bloque `danger-bg` lleno grita y compite con el formulario; el borde de 2 px (6.47:1) se ve igual de bien y deja leer los enlaces.
- **Foco y anuncio**: contenedor con `tabindex="-1"`, `role="alert"` y `aria-labelledby` al título. Al enviar, se desplaza hasta él y recibe el foco; el foco visible es `outline-ring` de 3 px con 2 px de separación. Además, `document.title` pasa a «Error: Nuevo producto · Cuartico» (`form.error_title_prefix`), y se quita al corregir y enviar bien.
- **Enlaces**: `href="#<id del campo>"`. Al pulsarlo: el campo se desplaza a la vista (el `scroll-padding` de §5.1 evita que quede bajo la barra) y recibe el foco. Si el error es de un grupo (radios, segmentado), el foco va a la primera opción.
- **Orden**: el de los campos en la página, no el de gravedad.
- **Cuándo desaparece**: al enviar de nuevo sin errores. No se actualiza mientras se escribe (coherente con D1).
- **Con un solo campo que pueda fallar**, no se usa (ver §7.2).
- **Errores de la API**: un 400/409 que se asigna a un campo entra en el resumen como uno más. Uno que no se asigna a ningún campo (409 de versión, error de red) sigue siendo un `Alert` aparte (§7.14), sin resumen.
- Por qué: con datos lentos y formularios largos en móvil, la persona ve de una vez cuántas cosas faltan y salta a cada una con un toque, en lugar de buscar en rojo bajando la página.

### 7.17 Filtros activos (`FilterChips`) y filtros plegados en móvil **[Nuevo v0.3, decisión D8] (A)**

Referencia: pantalla «Productos» de [`mockup-2026.html`](prototypes/mockup-2026.html) (en móvil, pulsa «Filtros»).

**Chips de filtros activos** (todos los anchos)
- **Dónde**: una fila debajo de la barra de filtros y encima de la tabla o lista. Solo se muestra si hay al menos un filtro distinto del valor por defecto.
- **Qué cuenta como filtro activo**: la búsqueda con texto, el Tipo distinto de «Todos», la Categoría distinta de «Todas» y el Estado distinto de **«Activos»** (el valor por defecto no genera chip). El filtro «Stock» llegará con HU-04.
- **Contenido**: el texto «Filtros activos:» (14 px `muted-foreground`), un chip por filtro y, al final, el botón **«Limpiar filtros»** (`link`, reutiliza `common.clear_filters`).
- **Chip**: `<button type="button">` con el texto `Campo: valor` («Categoría: Granos», «Búsqueda: «arroz»», «Estado: Inactivos») + icono `X` 16 px. `bg-muted`, borde `border`, `rounded-full`, 14 px 500 `foreground` (15.3:1), padding 0 × 8 px (12 px a la izquierda). Alto **44 px en móvil y 32 px en ≥ 768 px**. Hover: borde `input`. Foco `outline-ring`. `aria-label` = «Quitar filtro Categoría: Granos».
  El texto es largo a propósito: en inglés y con rutas de categoría largas el chip crece y la fila pasa a la siguiente línea (`flex-wrap`), nunca se corta.
- **Al quitar un chip**: se quita ese filtro, se vuelve a la página 1, el control correspondiente se actualiza, el foco pasa al **siguiente chip** (o, si era el último, al buscador) y `role="status"` anuncia el nuevo total. «Limpiar filtros» hace lo mismo con todos y deja el foco en el buscador.
- Por qué: con los filtros plegados en móvil, y en escritorio cuando el select ya no está a la vista, la persona tiene que saber **por qué** ve solo 3 productos. Y quitar un filtro concreto cuesta un toque.

**Filtros plegados en móvil (< 768 px)**
- **A la vista siempre**: una fila con el buscador (ocupa el resto del ancho) y el botón **«Filtros»** (`outline`, 44 px, icono `SlidersHorizontal`). Si hay filtros activos (sin contar la búsqueda, que ya está a la vista), el botón muestra el número en una píldora `bg-primary text-primary-foreground` 12 px 700 de 20 px: «Filtros (2)». `aria-label` «Filtros, 2 activos».
- **Plegado**: el botón es un disclosure (`aria-expanded` + `aria-controls`) que abre **en línea, debajo**, el bloque con Tipo, Categoría y Estado, en columna, a ancho completo. **No es una hoja ni un diálogo**: no tapa el listado, no atrapa el foco y no carga otro componente.
  Los filtros se aplican al momento, como en escritorio (no hay botón «Aplicar»). Cerrado por defecto; recuerda si estaba abierto mientras no se salga de la pantalla.
- Los chips siguen visibles debajo, plegado o no.
- **≥ 768 px**: sin cambios, todos los filtros a la vista en una fila. El botón «Filtros» no existe.
- Por qué: a 360 px los tres filtros ocupaban casi una pantalla antes del primer producto. Plegados, el listado se ve al entrar, y los chips cuentan qué hay aplicado.

### 7.18 Acciones masivas (barra contextual) **[Nuevo v0.3, decisión D2] (B: primero en pedidos)**

El aspecto queda **aprobado** para que todos los listados lo hereden; se programa con la primera necesidad real, que será «Marcar como entregados» en **pedidos**. En productos, no por ahora. Referencia: «Productos» de [`mockup-2026.html`](prototypes/mockup-2026.html) (marca casillas).

- **Selección**: casilla de 18 px por fila (área táctil de 44 px alrededor) en la primera columna; la de la cabecera selecciona la página y tiene estado indeterminado. Fila seleccionada con fondo `brand-subtle` (además de la casilla marcada: no depende solo del color).
- **Barra**: sustituye en el mismo sitio y con la misma altura (52 px) a la barra de la tabla. Fondo `sidebar` y texto `sidebar-foreground` (9.09 / 15.2): el teal oscuro se lee como «modo selección». Contenido: «3 seleccionados» (600, `aria-live`), «Seleccionar los 134», las acciones (`ghost` sobre teal) y «Quitar la selección». `role="region"` con nombre.
- Mientras hay selección, el menú «⋯» y el «Editar» de cada fila se desactivan (`aria-disabled` + tooltip `bulk.row_actions_disabled`).
- Cada acción tiene «Deshacer» en el toast. Las destructivas o que bloquean uso piden confirmación con el número («¿Desactivar 3 productos?»).
- **Móvil**: un botón «Seleccionar» muestra las casillas en las tarjetas; nunca pulsación larga (no se descubre y choca con el menú del sistema).
- Necesita backend: endpoints por lotes con un resultado por ítem. Al implementarla, `--scroll-padding-top` suma la altura de la barra (§5.1).

### 7.19 Panel lateral de edición (`SidePanel`) **[Nuevo v0.3, decisión D4] (B: primero en HU-04 compras)**

Se prueba primero en **HU-04** (consultar un producto sin perder la compra que se está registrando). En productos se mantiene la página de edición, que ya funciona.

- Solo en **≥ 1024 px**; por debajo, se navega a la página. Columna derecha de 368 px (23 rem) junto a la tabla, `sticky` arriba, con su propio scroll.
- **No modal**: `role="dialog"` **sin** `aria-modal`, sin fondo oscuro ni foco atrapado: la tabla sigue usable. No es el `Drawer` (§7.11), que sí atrapa el foco.
- Cabecera (título 17 px 700 «Editar «Arroz blanco»» + cerrar), formulario corto, pie con [Guardar] y el enlace «Abrir ficha completa».
- Al abrir, el foco va al título; Esc cierra y devuelve el foco al disparador; con cambios sin guardar, se pide confirmación (`products.discard_*`).
- Mientras está abierto, la fila que se edita lleva una marca `ring` de 3 px a la izquierda y la columna Categoría pasa a la línea del SKU para que la tabla quepa.

### 7.20 Paleta de comandos (Ctrl K / ⌘K) **[Nuevo v0.3, decisión D7] (B: cuando haya 5 o más módulos)**

Se programa cuando el panel tenga **5 o más módulos** (no antes de pedidos). Es un atajo, no la vía principal.

- Solo en escritorio (≥ 1024 px); en móvil ni se muestra el disparador ni responde al atajo.
- Disparador en la cabecera de la página: campo falso «Buscar o ir a…» con la tecla (`⌘K` en Mac, `Ctrl K` en el resto).
- Diálogo modal (`Dialog` de Base UI) con un combobox (`role="combobox"` + `aria-activedescendant`) y grupos: **Ir a** (pantallas), **Acciones** (Nuevo producto, Registrar compra, cambiar tema) y **Productos** (búsqueda en el servidor).
- Peso: cmdk son unos 5 KB gzip; si se puede, combobox propio con Base UI y 0 KB extra. Se mide en el PR.
- **No usar el `CommandDialog` de cmdk ni el de shadcn**: probablemente va sobre el Dialog de Radix, que inyecta `<style>` y rompería la CSP `style-src 'self'` y el test guardarraíl (ADR-004). Si se usa cmdk, solo su `Command` (la lista y el filtro), **compuesto dentro del `Dialog` de Base UI** (§7.10). Comprobar en el PR que no aparece ningún `<style>` inyectado.

### 7.21 Dashboard: KPIs y gráfico **[Nuevo v0.3, decisiones D5 y D6] (B: HU-10)**

Referencia: pantalla «Inicio» de [`mockup-2026.html`](prototypes/mockup-2026.html). Pendiente de Faro: qué cuenta como «por atender» y a qué tasa se calcula «USD eq.» ([mockup-2026.md §7a](mockup-2026.md#7-notas-de-ux-por-pantalla)).

- **Orden de los KPIs (D6), lo urgente primero**: Pedidos por atender → Por cobrar → Stock bajo → Ventas de 7 días. El primero lleva un borde superior `primary` de 3 px. Cada tarjeta es un enlace a su listado, ya filtrado (Stock bajo → Productos con el chip «Stock: bajo o sin stock»).
  Por qué: el panel sirve para actuar a primera hora; las ventas son contexto.
- **Multimoneda**: total en «USD eq.» y, debajo, el desglose real («412 USD + 384 560 CUP»); la tasa del día visible en la cabecera.
- **Gráfico propio, sin Recharts (D5)**: barras de una serie hechas con CSS (o SVG propio si hace falta interacción), en `primary` (≥ 3:1 como objeto gráfico), con `role="img"` y un resumen en texto. Recharts añadiría unos 100 KB gzip; se reconsidera solo si HU-10 pide gráficos interactivos o de varias series.
- **Error por módulo**: ver §7.14.

---

## 8. Accesibilidad (checklist) **[Sustituye a v0.1]**

- [ ] Todo con teclado; orden de tabulación = visual; foco visible con `ring` / `sidebar-ring` (nunca `ring/50`).
- [ ] Contraste AA según §3; ningún color fuera de los tokens. Borde de inputs con `input` (no `border`).
- [ ] Inputs con `<label>`; errores con `aria-invalid` + `aria-describedby`.
- [ ] Botones solo icono (⋯, sol/luna, mostrar contraseña, cerrar) con `aria-label` traducido; textos fijos en inglés de shadcn sustituidos por `t()`.
- [ ] Estados con texto, no solo color («Activo» incluido).
- [ ] Toasts y alertas anunciados; cambio de tema anunciado por `role="status"`.
- [ ] Diálogos, menús y hojas: foco atrapado donde toque, Esc, retorno de foco.
- [ ] Objetivos táctiles ≥ 44 px en < 768 px (incluidos ítems de menú y cerrar toast).
- [ ] `lang` del `<html>` según idioma; `prefers-reduced-motion` respetado; tema inicial = `prefers-color-scheme`.
- [ ] Zoom al 200 % sin pérdida; sin `user-scalable=no`.
- [ ] (v0.3) Nada enfocado queda tapado por una barra fija ni por la cabecera de la tabla (`scroll-padding`, §5.1; WCAG 2.4.11).
- [ ] (v0.3) Formularios: errores solo al enviar, resumen enfocado con enlaces a cada campo y «Error:» en el título (§7.16).
- [ ] (v0.3) Cambios de filtro y de página anunciados por `role="status"`; chips con `aria-label` «Quitar filtro…».
- [ ] Cero `<style>` inyectados (test guardarraíl de ADR-004) y cero violaciones CSP en staging.

---

## 9. Textos de interfaz comunes **[Sin cambios]**

La tabla de claves comunes de v0.1 sigue vigente (`common.*`, `nav.*`, `confirm.*`, `validation.*`); los textos por pantalla
están en [`copy.md`](copy.md). Nuevas de v0.2: botón de tema en [copy.md §11](copy.md#11-tema-claro--oscuro-tt-19--aprobado-2026-11-26) (aprobadas el 2026-11-26).
Nuevas de v0.3 (resumen de errores, filtros, paginación y, para más adelante, dashboard, acciones masivas, panel y ⌘K): [copy.md §12](copy.md#12-mockup-2026-v03--aprobado-2026-12-16), separadas en (A) y (B).
`validation.required` sigue existiendo, pero desde v0.3 es el último recurso: cada campo obligatorio usa un mensaje concreto (§7.2).

| Clave | es | en |
|---|---|---|
| `common.save` / `common.saving` | Guardar / Guardando… | Save / Saving… |
| `common.cancel` / `common.close` | Cancelar / Cerrar | Cancel / Close |
| `common.delete` / `common.edit` | Eliminar / Editar | Delete / Edit |
| `common.retry` / `common.undo` | Reintentar / Deshacer | Try again / Undo |
| `common.search` / `common.clear_search` | Buscar / Limpiar búsqueda | Search / Clear search |
| `common.more` | Más | More |
| `common.required` / `common.optional` | (obligatorio) / (opcional) | (required) / (optional) |
| `common.loading` | Cargando… | Loading… |
| `common.slow_network` | Está tardando más de lo normal. Revisa tu conexión. | This is taking longer than usual. Check your connection. |
| `common.offline` | Sin conexión. Los cambios no se guardarán hasta que vuelvas a tener internet. | You're offline. Changes won't be saved until you're back online. |
| `common.load_error` | No se pudo cargar la información. | We couldn't load the information. |
| `common.saved` | Cambios guardados | Changes saved |
| `common.skip_to_content` | Saltar al contenido | Skip to content |
| `common.pagination` | Mostrando {{from}}–{{to}} de {{total}} | Showing {{from}}–{{to}} of {{total}} |
| `nav.home` / `nav.orders` / `nav.products` / `nav.combos` | Inicio / Pedidos / Productos / Combos | Home / Orders / Products / Combos |
| `nav.logout` | Cerrar sesión | Log out |
| `confirm.delete_title` | ¿Eliminar «{{name}}»? | Delete "{{name}}"? |
| `confirm.irreversible` | Esta acción no se puede deshacer. | This action can't be undone. |
| `validation.required` | Este campo es obligatorio. | This field is required. |
| `validation.positive` | Debe ser mayor que 0. | Must be greater than 0. |

Tono: tuteo, frases cortas, verbos concretos.

---

## 10. Migración de cuartico-web (para Forja-Front) **[Nuevo]**

- Fase 1 (ADR-004): copiar `tokens.css` v0.2; el CSS antiguo pasa a `@layer legacy` y sigue funcionando gracias a los alias (§6 de `tokens.css`).
  Efecto visible desde el primer día: **las pantallas sin migrar ya toman la paleta B** (arena, teal, foco ámbar) y la densidad de escritorio, sin tocar su CSS.
- Cada pantalla migrada: sin clases `c-*`, sin `var(--color-*)` antiguos, revisión a 360 px y escritorio en claro y oscuro, visto bueno de Lienzo.
- Fase 6: borrar el bloque §6 de `tokens.css` y `global.css`. **Hecho** (PR #26 y v0.3 de este documento): `docs/design/tokens.css` ya no lleva alias; Forja-Front vuelve a copiarlo a `cuartico-web/src/styles/tokens.css`. El bloque vive solo en `prototypes/legacy-aliases.css` para los prototipos antiguos.

## 11. Revisión de los alias v0.1 **[Histórico desde v0.3]**

Se conserva como registro de por qué las pantallas sin migrar cambiaron de aspecto durante las fases 1–5. Los alias ya no existen en `tokens.css`.

Pares de v0.1 que cambian de valor al apuntar a B (todos siguen en AA):

| Alias v0.1 | Ahora | Antes → ahora | Nota |
|---|---|---|---|
| `--color-border-strong` | `input` | 4.76 → **3.54** | ≥ 3:1 (1.4.11). |
| `--color-focus` | `ring` | azul 6.70 → ámbar **5.02** | |
| `--color-text-muted` sobre `--color-surface-muted` | `muted-foreground` sobre `muted` | prohibido en oscuro (4.04) → **6.66 / 6.49** | Deja de estar prohibido. |
| `--color-surface-hover` | `accent` | 7.26 → **6.93 / 6.41** con texto atenuado | |
| `--color-link` / `--color-brand` sobre `--color-brand-subtle` | `primary` sobre `brand-subtle` | 5.2 → **4.86 / 7.77** | Justo en claro: no bajar más. |
| `--color-danger-text` | `destructive` | 6.47 / 7.7 → **6.47 / 5.98** | |
| `--radius-sm/md/lg` | derivados de `--radius` | 4/8/12 → 8/10/12 px | Solo forma. |
| `--control-height(-sm)` | densidad | 44/32 → 44·40 / 44·32 px | Las pantallas antiguas también se compactan en escritorio. |

---

## 12. Preparado para Combazo **[Sustituye a v0.1: nombres nuevos]**

- `[data-brand="combazo"]` sobre el mismo `tokens.css` (bloque reservado §4).
- **Solo remapea**: `--primary*`, `--ring`, `--brand-subtle*`, `--sidebar*`, `--radius` y `--font-family-display`. Estados, neutros, densidad y accesibilidad se heredan: un «Pagado» se ve igual en ambas marcas.
- La identidad de Combazo se propondrá con opciones en la fase 2; cualquier color nuevo pasa la misma verificación AA. Navegadores mínimos de Tailwind v4 para Combazo: se decidirá con datos (ADR-004, decisión 4).

---

## 13. Aprobación de la supervisión (v0.2)

Los cinco puntos fueron aprobados el 2026-11-26.

1. Este documento y `tokens.css` v0.2 como sustitutos de v0.1 (valores = propuesta B aprobada; nombres y estructura nuevos).
2. **Botón sol/luna** (§7.12): icono = modo al que se cambia (luna en claro, sol en oscuro); posiciones (barra superior móvil, pie de la barra lateral, login); sin opción «como el dispositivo» tras elegir; la elección es del navegador, no del usuario, y no se borra al cerrar sesión.
3. Claves de copy del tema ([copy.md §11](copy.md#11-tema-claro--oscuro-tt-19--aprobado-2026-11-26)).
4. Que las pantallas sin migrar tomen ya la paleta B a través de los alias (§10–11), en vez de convivir dos estilos durante la migración.
5. Lista de tarjetas en móvil (no tabla transformada) y menú «⋯» también en móvil para ≤ 3 acciones.

## 14. Aprobación de la supervisión (v0.2.2)

Los tres puntos fueron **aprobados el 2026-12-08**. Se implementan en la fase 6 de TT-19.

| # | Qué se aprobó | Dónde |
|---|---|---|
| 1 | Sin «⋯» cuando el menú solo tendría «Editar» (OPERATOR): en móvil se quita y en escritorio pasa a un botón «Editar» directo. Matiza el punto 5 de §13. | §7.8, §7.5 |
| 2 | Filtro segmentado: de botones con `aria-pressed` a grupo de radios (Base UI RadioGroup), con el mismo aspecto. | §7.7 |
| 3 | Botón de contraseña: la etiqueta cambia («Mostrar contraseña» / «Ocultar contraseña») y **sin** `aria-pressed`, como el botón de tema. | §7.15 |

Lo demás de v0.2.2 documenta el código tal como está o lo ya aprobado; no necesita aprobación nueva.

## 15. v0.3: mockup 2026 (aprobado 2026-12-16)

La supervisión aprobó el [mockup 2026](mockup-2026.md) y sus decisiones D1–D8 tal como las recomendó Lienzo («procede con la implementación», 2026-12-16).

| # | Decisión aprobada | Dónde | Cuándo |
|---|---|---|---|
| D1 | Validar **solo al enviar**, con resumen de errores, en todos los formularios | §7.2, §7.16 | **(A)** |
| D2 | Aspecto de las **acciones masivas** aprobado; se programan primero en pedidos | §7.18 | (B) pedidos |
| D3 | **Una sola altura de fila: 48 px**, sin selector de densidad | §7.5 | **(A)** |
| D4 | **Panel lateral** no modal; se prueba primero en HU-04 | §7.19 | (B) HU-04 |
| D5 | **Gráfico propio** (CSS/SVG), sin Recharts | §7.21 | (B) HU-10 |
| D6 | **KPIs con lo urgente primero** | §7.21 | (B) HU-10 |
| D7 | **Ctrl K / ⌘K** cuando haya 5 o más módulos | §7.20 | (B) ≥ 5 módulos |
| D8 | **Filtros plegados en móvil** tras «Filtros (n)» | §7.17 | **(A)** |

### (A) PR de seguimiento en `cuartico-web` (lista cerrada para Forja-Front)

| # | Qué | Dónde | Textos |
|---|---|---|---|
| A1 | **Validación solo al enviar** (`mode` y `reValidateMode` = `onSubmit`) en todos los formularios: login, producto, categoría, variantes y cambiar contraseña. Mensaje de error **encima** del input (orden etiqueta → ayuda → error → input). Mensajes concretos en lugar de `validation.required`. | §6, §7.2 | copy §12.1 |
| A2 | **Componente `ErrorSummary`** (foco, `role="alert"`, enlaces a cada campo, «Error:» en el título del documento). Sin resumen si el formulario tiene un solo campo que pueda fallar. | §7.16 | copy §12.1 |
| A3 | **`scroll-padding`**: copiar `tokens.css` v0.3 (trae `--scroll-padding-*` y ya no trae alias) y añadir la regla de `html` en `@layer base` de `index.css`. | §5.1 | — |
| A4 | **Chips de filtros activos** con «Limpiar filtros» (productos; categorías no tiene filtros). | §7.17 | copy §12.2 |
| A5 | **Filtros plegados en móvil** (D8): buscador + «Filtros (n)» como disclosure en línea. | §7.17 | copy §12.2 |
| A6 | **Tabla**: fila de 48 px (padding 4 × 16), cabecera fija (`sticky`, `overflow: clip` en la tarjeta) y **paginación numerada** en escritorio / «‹ Página 1 de 3 ›» en móvil, con foco al `h1` al cambiar de página. | §7.5 | copy §12.3 |
| A7 | **Estados vacío, carga y error**: no cambian. Solo las 3 comprobaciones de §7.14 (chips visibles en «sin resultados»; nada de filtros, chips ni paginación en «primer uso»; ni paginación ni contador durante la carga y el error). | §7.14 | — |

Fuera de (A), aunque estén en la tabla «Cambios que se pueden hacer ya» del mockup:
- **Migas de dos niveles** (fila 7 del mockup): no entran en este PR. Hoy el formulario ya tiene «Volver a productos», que cumple. Se retoman cuando haya una pantalla de tercer nivel o con HU-04, lo que llegue antes.
- **Badge de stock con icono** (fila 8): con HU-04, como estaba decidido el 2026-11-05.
- **Barra inferior de 4 pestañas** (fila 20): con pedidos.

### (B) Espera a su historia

| Qué | Historia | Dónde |
|---|---|---|
| Dashboard: KPIs por urgencia, multimoneda, gráfico propio, error por módulo | HU-10 | §7.21, §7.14 |
| Acciones masivas | Pedidos (la primera necesidad real) | §7.18 |
| Panel lateral de edición | HU-04 compras | §7.19 |
| Paleta Ctrl K / ⌘K | Cuando haya 5 o más módulos | §7.20 |

### Dudas de la fase 6 (PR #26), resueltas

| Duda | Respuesta | Dónde |
|---|---|---|
| a. Alias v0.1 sin uso | Quitados de `tokens.css`. Se movieron a `prototypes/legacy-aliases.css` solo para que los prototipos de los Sprints 1 y 2 sigan viéndose bien. | §2, §10 |
| b. Letra de botones e inputs | **Visto bueno**: 16 px en móvil y 14 px en escritorio es lo que siempre pidió §4; los 13,3 px eran un bug sin Preflight. | §4 |
| c. Variantes a 360 px | **Visto bueno**: «Editar» y «Desactivar» apilados en móvil, del mismo ancho, 44 px cada uno, «Editar» arriba. | §7.8 |
| d. Login valida al enviar y §7.2 decía «al salir del campo» | **Resuelto por D1**: ahora §7.2 dice «solo al enviar», que es lo que ya hace el login. Lo que le falta es el resumen de errores (A2). | §7.2 |

## Historial
| Versión | Fecha | Cambio |
|---|---|---|
| 0.1 | 2026-10-30 | Primera propuesta (Sprint 1) |
| 0.1.1 | 2026-10-30 | Posición de los botones en móvil (§7.1); enlace a `copy.md` (§9) |
| 0.1.2 | 2026-11-05 | Barra inferior móvil del Sprint 1 y cómo crece hasta «Más» (§7.8) |
| 0.2 | 2026-11-25 | TT-19: propuesta B con nombres de shadcn/ui, claro y oscuro, densidad por ancho, badges, segmentado, menú «⋯», toasts propios, Drawer, botón sol/luna, alias v0.1 para la migración |
| 0.2.1 | 2026-12-08 | Alineado con el código de TT-19 fase 2 (PR #20): en tablet el avatar de la barra contraída abre la hoja «Cuenta» (§7.11, §7.13); en móvil los toasts van 5,5 rem por encima de la barra inferior para no tapar «Nuevo» (§7.9) |
| 0.2.2 | 2026-12-08 | Alineado con TT-19 fases 3 y 4 (develop `ea3a8ec`). Se documenta el código como está: `h1` de 16 px en 403/404 como excepción (§4, §7.14), `h3` de subsección y «Stock y costo» dentro de «Inventario» (§4, §7.4), categoría en la línea del SKU y contador junto al título (§7.5), botones visibles en las filas de variantes (§7.8), botón `outline` en el estado vacío (§7.14), toast por encima de la barra inferior (§5) y la pestaña «Cuenta»/«Más» también abre la hoja (§7.11). Nuevo: botón de contraseña con icono (§7.15, aprobado para la fase 6). Aprobado por la supervisión el 2026-12-08 para la fase 6 (§14): sin «⋯» de un solo ítem, el filtro segmentado como grupo de radios y el botón de contraseña con etiqueta que cambia y sin `aria-pressed` |
| 0.3 | 2026-12-16 | Mockup 2026 aprobado por la supervisión (D1–D8, §15). **(A), PR de seguimiento**: validación solo al enviar con resumen de errores y error encima del input (§7.2, §7.16), `scroll-padding` (§5.1, tokens nuevos), chips de filtros activos y filtros plegados en móvil (§7.17), fila de 48 px, cabecera fija y paginación numerada (§7.5); estados sin cambios (§7.14). **(B), con su historia**: acciones masivas (§7.18), panel lateral (§7.19), Ctrl K (§7.20), dashboard (§7.21). Dudas de la fase 6: alias v0.1 fuera de `tokens.css` (§2, §10), letra de controles 16/14 px (§4), variantes apiladas en móvil (§7.8). Contrastes de las combinaciones nuevas (§3.5) |
