# Diseño (Lienzo)

Responsable: Lienzo (diseñador web y de marca).

| Archivo / carpeta | Qué es | Estado |
|---|---|---|
| [`design-system.md`](design-system.md) | Design system de Cuartico v0.3 (propuesta B, Tailwind + shadcn/ui): paleta AA claro y oscuro, tipografía, densidad, radios, sombras, estados, componentes (badge, segmentado, menú «⋯», toast propio, Drawer, botón sol/luna, botón de contraseña con icono) y, desde v0.3, resumen de errores, filtros activos, tabla de 48 px con cabecera fija y paginación, y los componentes futuros del mockup 2026. Sustituye a v0.1. | Versión actual **v0.3** (2026-12-16). **La base v0.2 la aprobó la supervisión el 2026-11-26**; los 3 cambios de v0.2.2 para la fase 6, el 2026-12-08 ([§14](design-system.md#14-aprobación-de-la-supervisión-v022)). **v0.3 recoge el mockup 2026, aprobado el 2026-12-16** ([§15](design-system.md#15-v03-mockup-2026-aprobado-2026-12-16)): (A) PR de seguimiento y (B) con su historia. |
| [`tokens.css`](tokens.css) | Tokens con nombres de shadcn/ui, claro y oscuro (`data-theme` + `prefers-color-scheme`), puente `@theme inline` para Tailwind v4 y `--scroll-padding-*` (v0.3). **Sin alias v0.1** desde v0.3. Forja-Front lo copia a `cuartico-web/src/styles/`. | v0.3 · valores **Aprobado (2026-11-26)**; scroll-padding **Aprobado (2026-12-16)** |
| [`prototypes/legacy-aliases.css`](prototypes/legacy-aliases.css) | Los alias v0.1 que salieron de `tokens.css` en v0.3. Solo los cargan los prototipos de los Sprints 1 y 2 para seguir viéndose como se aprobaron. **No se copia a la app.** | Histórico |
| [`redesign-proposals.md`](redesign-proposals.md) · [`prototypes/redesign-proposals.html`](prototypes/redesign-proposals.html) | Propuestas A/B del rediseño; B aprobada (2026-11-13). El prototipo incluye el botón sol/luna (TT-19). | B **Aprobada** · botón sol/luna aprobado (2026-11-26) |
| [`prototypes/`](prototypes/) | Prototipos HTML, aprobados por la supervisión antes de implementarlos. | — |
| [`prototypes/design-system.html`](prototypes/design-system.html) | Muestrario navegable de todos los componentes (usa `../tokens.css`; ábrelo en el navegador y cambia el ancho de la ventana para ver móvil/tablet/escritorio). | v0.1 |
| [`prototypes/login.html`](prototypes/login.html) | Login (HU-01): es/en, validación, credenciales inválidas, «servidor despertando» a los 5 s, error de red, comprobación de sesión. | Sprint 1 · **Aprobado (2026-11-05)** |
| [`prototypes/products.html`](prototypes/products.html) | Layout del panel (HU-01) + productos (HU-02): listado con búsqueda, filtros, paginación, tabla/tarjetas, estados vacío/carga/error; formulario de alta/edición; desactivar solo ADMIN. Moneda por defecto USD; etiquetas de stock ocultas hasta HU-04. | Sprint 1 · **Aprobado (2026-11-05)** |
| [`prototypes/categories.html`](prototypes/categories.html) | Categorías (HU-15, solo ADMIN): árbol con las 4 raíces y su tipo, crear (raíz o subcategoría, máx. 3 niveles), renombrar es/en, activar/desactivar con bloqueos explicados, duplicados en el campo, pantalla «Sin acceso» para OPERATOR, móvil con hoja de acciones. | Sprint 2 · **Aprobado (2026-11-09)** |
| [`prototypes/products-v2.html`](prototypes/products-v2.html) | Productos con categoría jerárquica, tipo derivado y atributos (marca, modelo, garantía, unidad fija) (HU-15) y variantes (HU-16): generador talla × color, lista de variantes con edición por fila, stock agregado, conversión simple ↔ con variantes. Sustituye a `products.html` como referencia de productos. | Sprint 2 · **Aprobado (2026-11-09)** |
| [`mockup-2026.md`](mockup-2026.md) · [`prototypes/mockup-2026.html`](prototypes/mockup-2026.html) | Mockup del panel con las pautas de 2026 sobre la propuesta B: dashboard (adelanta HU-10), productos con selección múltiple, barra de acciones masivas, filtros activos, panel lateral no modal y densidad Carbon, y formulario con resumen de errores al enviar. También incluye Ctrl K, estados de carga, vacío y error, y vista escritorio y móvil (360 px) en claro y oscuro. La nota trae la tabla de cambios (pauta, fuente, impacto), qué no adoptar y 8 decisiones. Lo aprobado está en el design system v0.3 (§15) y en copy §12. | **Aprobado (2026-12-16)**, con D1–D8 como recomendó Lienzo |
| [`research/2026-12-11-admin-panel-guidelines.md`](research/2026-12-11-admin-panel-guidelines.md) · [`research/2026-12-11-design-system-trends.md`](research/2026-12-11-design-system-trends.md) | Informes de investigación con fuentes: pautas de paneles de gestión (NN/g, Carbon, Apple HIG, GOV.UK, W3C, web.dev) y novedades de los design systems (shadcn/ui, Tailwind v4, M3 Expressive, Liquid Glass). Son la base del mockup 2026. | **Aprobado (2026-12-16)** |
| [`ux-notes/`](ux-notes/) | Notas de UX por pantalla: flujo, decisiones justificadas, estados, accesibilidad y puntos abiertos ([login](ux-notes/login.md), [productos](ux-notes/products.md), [categorías](ux-notes/categories.md), [productos v2](ux-notes/products-v2.md)). Las de Sprint 2 incluyen notas para Faro. | Sprints 1 y 2 · categorías y productos v2 **Aprobado (2026-11-09)** |
| [`copy.md`](copy.md) | Textos de interfaz es/en por pantalla (claves para react-i18next) y redacción propuesta para los mensajes de error nuevos de la API. | §1–7 **Aprobado (2026-11-07)** · §8–10 (Sprint 2) **Aprobado (2026-11-09)** · §11 (tema) **Aprobado (2026-11-26)** · v0.2.2: `products.badge_active` añadida y textos del botón de contraseña cambiados (aprobado para la fase 6) · §12 (mockup 2026, separado en A y B) **Aprobado (2026-12-16)** |

**Cómo ver los prototipos**: abre el `.html` en el navegador desde `docs/design/prototypes/` (necesita `../tokens.css`; los de los Sprints 1 y 2, además, `legacy-aliases.css`; `redesign-proposals.html` y `mockup-2026.html` son autocontenidos).
Cambia el ancho de la ventana para ver móvil (< 768 px), tablet y escritorio (≥ 1024 px). El botón **⚙ Prototipo**
(borde discontinuo magenta, no forma parte del diseño) permite elegir rol (ADMIN/OPERATOR), respuestas simuladas de la API, sin conexión, tema y previsualizar las etiquetas de stock de HU-04.
El login lleva a `products.html` con el rol elegido. `categories.html` y `products-v2.html` se enlazan entre sí (menú lateral y hoja «Más»)
y comparten el rol elegido en ⚙.

Reglas que ya aplican:

- Marca: **Cuartico** es la herramienta interna; **Combazo** es la marca de cara al cliente (ver [README](../../README.md)).
  Combazo reutilizará `tokens.css` remapeando solo los tokens de marca (`[data-brand="combazo"]`).
- Los componentes usan **solo tokens semánticos** (`--color-*`, `--space-*`…), nunca los `--base-*` ni colores sueltos.
- La web es bilingüe (es/en): los textos de interfaz se entregan en los dos idiomas (ver §9 del design system).
- Usuarios en Cuba con datos móviles caros e inestables: diseño ligero (fuentes del sistema, iconos SVG en línea, sin librerías de UI), pensado primero para el móvil.
- Las apps Android son la fase 4; no hay diseño de ellas todavía.
- Cada prototipo lo aprueba la supervisión antes de pasar a implementación (ver el flujo en [CLAUDE.md](../../CLAUDE.md#el-equipo)).
