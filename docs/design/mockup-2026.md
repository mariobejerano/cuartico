# Mockup 2026 del panel Cuartico

> Responsable: Lienzo · 2026-12-11 · **Estado: Aprobado por la supervisión (2026-12-16)**, con las decisiones D1–D8 tal como se recomiendan en el §8.
> Lo aprobado ya está en el [design system v0.3 §15](design-system.md#15-v03-mockup-2026-aprobado-2026-12-16) (qué se implementa ya y qué espera a su historia) y en [copy.md §12](copy.md#12-mockup-2026-v03--aprobado-2026-12-16). Si esta nota y el design system no coinciden, manda el design system.
> Prototipo: [`prototypes/mockup-2026.html`](prototypes/mockup-2026.html) (autocontenido; ábrelo sin red).
> Base: propuesta B y [design system v0.2.2](design-system.md). Pautas: [informe de paneles de gestión](research/2026-12-11-admin-panel-guidelines.md) y [informe de tendencias](research/2026-12-11-design-system-trends.md).
> No cambia ningún token ni color: todo usa `tokens.css` v0.2. Los contrastes nuevos están en el §4.

## 1. Cómo ver el prototipo

La barra de arriba (borde magenta discontinuo, no es parte del diseño) permite elegir:

- **Pantalla**: a) Inicio (dashboard), b) Productos, c) Formulario.
- **Vista**: escritorio, o móvil en un marco de 360 px con scroll propio.
- **Tema**: claro u oscuro. El botón sol/luna de la app hace lo mismo y lo guarda en `cuartico.theme`.
- **Datos**: Normal, Cargando, Cargando > 10 s, Vacío y Error.
- **Rol**: ADMIN u OPERATOR. OPERATOR no ve «Desactivar» ni el menú «⋯».

Qué probar:

- **Productos (escritorio)**:
  - Marca varias casillas: la barra de la tabla se cambia por la barra teal de acciones.
  - Pulsa «Editar» en una fila: se abre el panel lateral (necesita ≥ 1024 px).
  - Prueba la densidad «Estándar / Compactas».
  - Pulsa la tarjeta «Stock bajo» de Inicio: abre Productos ya filtrado, con el chip del filtro visible.
- **Formulario**:
  - Pulsa «Guardar producto». Los datos de ejemplo traen 3 errores a propósito.
  - Usa los enlaces del resumen para ir a cada campo.
- **Ctrl K / ⌘K** (solo en escritorio): abre la paleta de comandos.
- **Datos ficticios**:
  - La tasa del día es inventada: 1 USD = 440 CUP.
  - Para ver la paginación, el prototipo muestra 8 filas por página. En la app serían 20.

## 2. Cambios que se pueden hacer ya

Afectan a pantallas que ya existen (layout, productos y formulario). El impacto en el código se mide así: **pequeño** = solo CSS o un componente aislado; **medio** = un componente nuevo o un cambio de comportamiento con tests; **grande** = hace falta backend o una dependencia nueva.

| # | Cambio respecto a B / v0.2.2 | Pauta y fuente | Impacto |
|---|---|---|---|
| 1 | **Validación solo al enviar.** Hoy se valida también al salir del campo (§7.2). Al enviar aparece un **resumen de errores** arriba, que recibe el foco, con un enlace a cada campo, y el título de la página empieza por «Error:». Cada campo mantiene su mensaje y el error se coloca **encima** del input (patrón GOV.UK), no debajo. | GOV.UK *Validation* y *Error summary*. El modo por defecto de react-hook-form ya es `onSubmit` (informe 1, §3). | Medio: componente `ErrorSummary`, cambio de `mode` y tests de foco. |
| 2 | **Mensajes de error concretos** («Escribe el nombre del producto.») en lugar del genérico «Este campo es obligatorio.». | GOV.UK. NN/g *Web form design*: el error dice cómo arreglarlo. | Pequeño: claves de i18n nuevas (§6). |
| 3 | **`scroll-padding` bajo las barras fijas.** Así, un campo o una fila enfocados nunca quedan tapados por la barra superior, la inferior o la de la tabla. | WCAG 2.2, 2.4.11 *Focus Not Obscured* (informe 1, §5). | Pequeño: CSS en `html` y en `main`, con un valor por ancho. |
| 4 | **Filtros activos visibles como chips** («Categoría: Granos ✕», «Limpiar filtros»). En móvil, los filtros se pliegan tras un botón «Filtros (n)» y la búsqueda queda siempre a la vista. | NN/g *Data tables*: indicador de filtros activos. | Medio: componente `FilterChips`, y en móvil un plegable o una hoja. |
| 5 | **Densidad de filas al estilo Carbon.** Estándar de 48 px (dos líneas: nombre + SKU), cuando hoy salen unos 56 px por el padding de 12 px. Compacta de 40 px (una línea; el SKU pasa a su propia columna). | Carbon *Data table*: 40 px por defecto y filas altas solo con dos líneas. | Pequeño para fijar 48 px. Medio si se añade el selector (decisión D3). |
| 6 | **Cabecera de tabla fija** (`sticky`) bajo la barra de la tabla. La tarjeta usa `overflow: clip` para que `sticky` funcione. | NN/g *Data tables*: cabecera fija. | Pequeño. |
| 7 | **Migas solo con 2 o más niveles.** En escritorio: «Productos / Nuevo producto», con la página actual sin enlace. En móvil, solo «‹ Productos» (el padre). En el listado no hay migas. | NN/g *Breadcrumbs* (2026-09): jerarquía y no historial; en móvil solo el padre; poco útiles con 1 o 2 niveles. | Pequeño: hoy el formulario ya tiene «Volver a productos». |
| 8 | **Badge de stock con icono + texto + color** (triángulo = Stock bajo, octógono = Sin stock), en lugar del punto. Se ordena por gravedad. | Carbon *Status indicator*: icono, texto y color; se muestra el más grave. | Pequeño. Se muestra con HU-04 (decisión 2026-11-05). |
| 9 | **Paginación numerada** en escritorio («Anterior 1 2 3 Siguiente» + «Mostrando 1–20 de N»). En móvil, «‹ Página 1 de 3 ›» con botones de 44 px. **Sin scroll infinito.** | NN/g *Infinite scrolling* (2022): con poco ancho de banda y cuando se buscan o comparan cosas, paginar. web.dev: páginas pequeñas en servidor. | Pequeño: ya hay paginación en servidor. |
| 10 | **Objetivos táctiles de 44 px** también en los chips, en la paginación móvil, en las casillas de selección (área de 44 px alrededor de la casilla de 18 px) y en los enlaces del pie de tarjeta. | WCAG 2.5.8 (mínimo 24) y el objetivo de 44 de Apple y Fluent (informe 1, §5). | Pequeño. |
| 11 | **Estados de carga según la duración.** Skeleton de página durante la carga y aviso «Está tardando más de lo normal…» a los 10 s (ya está en v0.2.2). Nuevo: el **reintento de un módulo** usa un spinner en su botón, no un skeleton de toda la página. | NN/g *Skeleton screens* (2026-09): skeleton para la página, spinner para un módulo y barra de progreso a partir de 10 s. | Pequeño. |
| 12 | **Tres estados vacíos distintos**: primer uso (con la acción para empezar), sin resultados («Limpiar filtros») y error (con un código para soporte y «Reintentar»). El estado sustituye a la tabla, y durante la carga nunca se muestra «Sin registros». | Carbon *Empty states* (2026-08), NN/g (2021) y shadcn `Empty`. | Pequeño: ya existen `EmptyState` y el error de carga, y el primer uso ya oculta los filtros. |

## 3. Cambios para cada historia

| # | Cambio | Pauta y fuente | Historia | Impacto |
|---|---|---|---|---|
| 13 | **Dashboard con los KPIs ordenados por urgencia**: Pedidos por atender → Por cobrar → Stock bajo → Ventas de 7 días. El primero lleva un borde teal arriba. Cada tarjeta es un enlace a su listado (en Stock bajo, con el filtro aplicado). | Carbon *Dashboards*: lo principal arriba y con más peso, pocas métricas y el mismo color para el mismo dato. | **HU-10** | Grande: endpoints de resumen. |
| 14 | **Importes multimoneda en el dashboard**: el total va en «USD eq.» y debajo el desglose real («412 USD + 384 560 CUP»), con la **tasa del día** visible en la cabecera. | Regla de negocio de CLAUDE.md (multimoneda con la tasa de cada operación). Sin fuente externa. | HU-10 | Medio. |
| 15 | **Gráfico de ventas hecho con CSS**, sin Recharts. Las barras usan `primary` y llevan `role="img"` con un resumen de texto. Si hace falta interacción, se usa SVG propio. | Rendimiento en redes lentas (web.dev, INP/LCP). Carbon: el mismo color para el mismo dato. | HU-10 | Pequeño. Recharts añadiría unos 100 KB gzip (decisión D5). |
| 16 | **Error parcial por módulo**: si falla «Pedidos», el resto del dashboard se muestra y ese módulo enseña su error y «Reintentar». | NN/g *Skeleton screens* (spinner para un módulo) y Carbon *Empty states* (error). | HU-10 | Medio: una consulta por módulo. |
| 17 | **Acciones masivas con barra contextual** (teal `sidebar`, que se lee como «modo selección»). La barra sustituye a la de la tabla; los menús y el «Editar» de cada fila se desactivan mientras hay selección; existe «Seleccionar los N» además de la página, y cada acción tiene «Deshacer» en el toast. En móvil, un botón «Seleccionar» activa las casillas. | Carbon *Data table, batch actions* (2026-09). | Cuando haya una necesidad real (decisión D2): cambiar la categoría o desactivar varios productos, o marcar pedidos como entregados (pedidos). | Grande: endpoints por lotes con un resultado por ítem. |
| 18 | **Editar en un panel lateral no modal** (≥ 1024 px) para los datos rápidos: nombre, categoría, precio y stock mínimo. La tabla sigue siendo usable; Esc cierra el panel y devuelve el foco; si hay cambios sin guardar, se pide confirmación. «Abrir ficha completa» lleva al formulario (variantes, atributos). Por debajo de 1024 px se navega al formulario. | NN/g *Data tables*: editar en un panel lateral no modal es mejor que en un modal. | Ideal para **HU-04 compras** (ver la ficha del producto sin perder la lista) y para pedidos. En productos es opcional (decisión D4). | Medio: componente `SidePanel` (no es Drawer: no atrapa el foco) y layout en dos columnas. |
| 19 | **Paleta de comandos Ctrl K / ⌘K** solo en escritorio: Ir a (pantallas), Acciones (Nuevo producto, Registrar compra, tema) y Productos (búsqueda). Es un atajo, no la vía principal de acceso. En móvil no se muestra. | shadcn `Command`/`CommandDialog` (cmdk). Informe 1, §1: ayuda en escritorio, no acceso principal en móvil. | Cuando haya 5 o más módulos (con HU-04 y pedidos). | Medio: cmdk pesa unos 5 KB, o un combobox propio con Base UI. |
| 20 | **Barra inferior móvil con 4 pestañas** (Inicio · Pedidos · Productos · Más) y la barra lateral con los módulos futuros. | Apple HIG *Tab bars*: pocas pestañas de una palabra; no ocultar ni desactivar pestañas. | Con pedidos. | Pequeño. |

## 4. Contrastes nuevos (WCAG 2.x)

No hay colores nuevos. Lo que cambia son algunas combinaciones de tokens:

| Combinación | Claro | Oscuro | Uso |
|---|---|---|---|
| `foreground` sobre `brand-subtle` (fila seleccionada) | ≥ 15:1 | ≥ 13:1 | Fila y tarjeta seleccionadas (además llevan la casilla marcada: no depende solo del color) |
| `muted-foreground` sobre `brand-subtle` | 6.77 | ≈ 6.7 | SKU de una fila seleccionada |
| `sidebar-foreground` sobre `sidebar` | 9.09 | 15.2 | Barra de acciones masivas (igual que la barra lateral) |
| `primary` sobre `card` (barras del gráfico) | 5.47 | ≥ 9 | Gráfico: ≥ 3:1 para objetos gráficos (1.4.11) |
| `destructive` sobre `card` (borde y enlaces del resumen de errores) | 6.47 | 5.98 | Resumen de errores |
| `warning-fg` / `danger-fg` sobre `card` (iconos de stock y «hace 3 días») | 6.37 / ≈ 7.6 | 10.4 / 8.5 | Indicadores de estado |

## 5. Lo que NO recomiendo adoptar

| Tendencia o patrón | Por qué no |
|---|---|
| **Liquid Glass** (cristal translúcido) en el contenido | La propia Apple pide no usarlo en la capa de contenido. Encima de tablas y formularios baja el contraste, y en móviles baratos el `backdrop-filter` va a tirones. Las superficies se quedan sólidas. |
| **Scroll infinito** en los listados | Con datos móviles caros e inestables, carga más de lo que se mira, impide volver a «la página 3» y esconde el pie. NN/g lo desaconseja para buscar y comparar. |
| **Fuentes web** (Inter 4, Geist) | Cuestan 30–100 KB y un parpadeo de texto en la primera carga. Las fuentes del sistema ya cumplen (principio 3 del design system). |
| **Recharts** para un solo gráfico de barras | Unos 100 KB gzip para algo que hacen 20 líneas de CSS. Se reconsidera si HU-10 pide gráficos interactivos o de varias series. |
| **Material 3 Expressive** (formas y movimiento con rebote) | Está pensado para Android y Wear OS. En un panel denso distrae, y el movimiento con rebote choca con *reduced motion*. |
| **Migrar los tokens a OKLCH** | Los hex de v0.2 ya están verificados en AA. Pasarlos a OKLCH obliga a recalcular todo sin ningún beneficio visible. Tailwind v4 acepta hex sin problemas. |
| **APCA / WCAG 3** como criterio de contraste | Siguen siendo borradores (W3C, 2026-11). Seguimos con WCAG 2.2 AA. |
| **Cambiar el estilo base a «Mira» o «Luma» de shadcn** | Nuestros tokens ya definen densidad y forma. «Mira» sirve como referencia de densidad, pero adoptarlo cambiaría radios y espaciados ya aprobados. |
| **Selección con pulsación larga** en móvil | No se descubre y entra en conflicto con el menú del sistema. Mejor el botón «Seleccionar» explícito. |
| **Interacciones solo de arrastre** (reordenar arrastrando) | WCAG 2.5.7: si alguna vez hace falta, con botones subir/bajar. |

## 6. Textos nuevos (es / en)

| Clave propuesta | es | en |
|---|---|---|
| `form.error_summary_one` / `_other` | Hay 1 problema que corregir / Hay {{count}} problemas que corregir | There is 1 problem to fix / There are {{count}} problems to fix |
| `form.error_summary_help` | Pulsa cada error para ir al campo. | Select each error to go to the field. |
| `form.error_title_prefix` | Error: | Error: |
| `products.name_required` | Escribe el nombre del producto. | Enter the product name. |
| `products.category_required` | Elige una categoría. | Choose a category. |
| `filters.active` | Filtros activos: | Active filters: |
| `filters.remove` | Quitar filtro {{label}} | Remove filter {{label}} |
| `filters.clear` | Limpiar filtros | Clear filters |
| `filters.button` | Filtros | Filters |
| `products.stock_filter` / `stock_low_or_out` | Stock / Bajo o sin stock | Stock / Low or out of stock |
| `table.density` / `_standard` / `_compact` | Filas / Estándar / Compactas | Rows / Standard / Compact |
| `bulk.selected_one` / `_other` | 1 seleccionado / {{count}} seleccionados | 1 selected / {{count}} selected |
| `bulk.select_all_matching` | Seleccionar los {{count}} | Select all {{count}} |
| `bulk.clear` | Quitar la selección | Clear selection |
| `bulk.row_actions_disabled` | Quita la selección para usar las acciones de fila | Clear the selection to use row actions |
| `bulk.change_category` / `_title` | Cambiar categoría / Cambiar la categoría de {{count}} productos | Change category / Change the category of {{count}} products |
| `bulk.deactivate_title` | ¿Desactivar {{count}} productos? | Deactivate {{count}} products? |
| `bulk.deactivated` | {{count}} productos desactivados. | {{count}} products deactivated. |
| `panel.edit_title` / `panel.close` / `panel.open_full` | Editar «{{name}}» / Cerrar el panel / Abrir ficha completa | Edit "{{name}}" / Close panel / Open full record |
| `cmdk.trigger` / `cmdk.placeholder` | Buscar o ir a… / Pantallas, acciones o productos… | Search or go to… / Screens, actions or products… |
| `cmdk.group_go` / `_actions` / `_products` | Ir a / Acciones / Productos | Go to / Actions / Products |
| `cmdk.no_results` | Sin resultados para «{{q}}». | No results for "{{q}}". |
| `dashboard.orders_to_handle` | Pedidos por atender | Orders to handle |
| `dashboard.receivable` | Por cobrar | Receivable |
| `dashboard.low_stock` | Stock bajo | Low stock |
| `dashboard.sales_7d` | Ventas 7 días | Sales, last 7 days |
| `dashboard.usd_eq` | USD eq. | USD eq. |
| `dashboard.rate_today` | Tasa del día: 1 USD = {{rate}} CUP ({{time}}) | Today's rate: 1 USD = {{rate}} CUP ({{time}}) |
| `dashboard.older_than` | {{count}} llevan más de 2 días | {{count}} older than 2 days |
| `dashboard.empty_title` / `_body` | Aquí verás cómo va el negocio / Cuando registres productos, compras y pedidos, este resumen te dirá qué pedidos atender, cuánto te deben y qué se está agotando. | This is where you'll see how the business is doing / Once you record products, purchases and orders, this summary will show which orders to handle, what you're owed and what's running out. |
| `dashboard.module_error` | No se pudieron cargar los pedidos. El resto del resumen está al día. | We couldn't load the orders. The rest of the summary is up to date. |

## 7. Notas de UX por pantalla

**a) Inicio**
- **Flujo**: se mira a primera hora → se pulsa el KPI más urgente → se llega a su listado ya filtrado.
- **Carga**: skeleton con la forma de los KPI y de las tarjetas.
- **Primer uso**: tres pasos para empezar, en lugar de KPI a cero.
- **Error de un módulo**: solo ese módulo lo muestra, con «Reintentar».
- **Pedidos antiguos**: los de más de 2 días llevan reloj + texto en `warning`.
- **Pendiente de Faro (HU-10)**: definir qué cuenta como «por atender» (¿`PENDING` + `CONFIRMED`?) y a qué tasa se calcula el «USD eq.» (¿la de cada pago o la del día?).

**b) Productos**
- **Selección**: una casilla por fila, la de la cabecera con estado indeterminado, y la barra de acciones con `role="region"` y el contador en `aria-live`.
- **Panel lateral**: `role="dialog"` sin `aria-modal`, y el foco va a su título al abrirse.
- **Mientras el panel está abierto**: la columna Categoría pasa a la línea del SKU para que la tabla quepa.
- **Al cambiar un filtro**: se vuelve a la página 1 y el número de resultados se anuncia por `role="status"`.

**c) Formulario**
- **Al enviar con errores**: el foco va al resumen (`role="alert"`, `tabindex="-1"`). Cada enlace lleva al campo y lo enfoca. Gracias a `scroll-padding`, el campo no queda bajo la barra superior móvil.
- **Los errores no se borran mientras escribes**: se vuelven a validar al enviar (GOV.UK).
- **Al guardar**: el botón pasa a «Guardando…» con un spinner.
- **Siguen igual que hoy**: los errores 409 y de versión (copy §5).

## 8. Decisiones que necesita la supervisión

| # | Decisión | Mi recomendación |
|---|---|---|
| D1 | ¿Validar **solo al enviar**, con resumen de errores, en lugar de al salir del campo y al enviar (§7.2 actual)? | **Sí**, en todos los formularios. Así el error no salta mientras la persona todavía está escribiendo. |
| D2 | ¿Acciones masivas en productos ahora, o esperar a que se necesiten de verdad? | **Esperar.** Hoy hay pocos productos. Primero en pedidos («marcar entregados»). El patrón visual se aprueba ya para que todos los listados lo hereden. |
| D3 | ¿Selector de densidad (Estándar / Compactas) o una sola altura? | **Una sola altura**: 48 px, ya. El selector, solo si alguien lo pide. |
| D4 | ¿Panel lateral para editar productos, o solo en compras y pedidos? | **Probarlo primero en HU-04** (consultar un producto mientras se registra una compra). En productos se mantiene la página de edición, que ya funciona. |
| D5 | ¿Gráfico del dashboard con CSS/SVG propio en lugar de Recharts? | **CSS/SVG propio** mientras baste con un gráfico de barras de una serie. |
| D6 | ¿Orden de los KPI: lo urgente primero (pedidos, cobros, stock) y las ventas al final? | **Sí.** El panel sirve para actuar; las ventas son contexto. |
| D7 | ¿Paleta Ctrl K? | **Sí, pero más adelante**, cuando haya 5 o más módulos. No antes de pedidos. |
| D8 | ¿Filtros plegados tras «Filtros (n)» en móvil? | **Sí**: deja el listado a la vista en 360 px, y los chips siguen mostrando qué hay aplicado. |

Si la supervisión aprueba, Lienzo pasará lo aprobado al design system (v0.3) y a `copy.md`.
