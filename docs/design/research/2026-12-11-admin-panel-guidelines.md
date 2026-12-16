# Investigación (Sonnet 5.5, 2026-12-11): pautas para paneles de gestión responsive

M3 y Fluent (componentes) no se pudieron leer: no se citan pautas de M3 no confirmadas.

## 1. Navegación
- Compacto: barra inferior; expandido: rail o drawer. https://developer.android.com/develop/ui/compose/layouts/adaptive/build-adaptive-navigation
- shadcn Sidebar: collapsible offcanvas/icon/none; en móvil dentro de Sheet; Ctrl/Cmd+B; variantes sidebar/floating/inset. https://ui.shadcn.com/docs/components/sidebar
- Apple HIG Tab bars (2026-06-08): pocas pestañas, etiquetas de una palabra, evitar «More», no ocultar ni deshabilitar pestañas, badges solo para lo crítico. «3-5 pestañas» no confirmado. https://developer.apple.com/design/human-interface-guidelines/tab-bars
- Command palette: shadcn Command (cmdk), CommandDialog, CommandShortcut; ayuda en escritorio, no acceso principal en móvil. Sin guía primaria de cuándo usarla.
- Migas (NN/g, revisado 2026-09-01): jerarquía, no historial; la página actual no es enlace; poco útiles con 1-2 niveles; en móvil solo el padre. https://www.nngroup.com/articles/breadcrumbs/ · shadcn BreadcrumbEllipsis.

## 2. Tablas de datos
- NN/g Data Tables (2022-04-03): primera columna legible (nombre, no ID), columnas por importancia, cabecera y primera columna fijas, indicador de filtros activos; acciones inline solo si son 1-2, si no menú; editar en panel lateral no modal mejor que modal. https://www.nngroup.com/articles/data-tables/
- Acciones masivas (Carbon, 2026-09-30): checkboxes + barra contextual que sustituye a la de la tabla; menús por fila deshabilitados con selección activa. https://carbondesignsystem.com/components/data-table/usage/
- Densidad Carbon: filas de 24/32/40 (defecto)/48/64 px; altas solo con dos líneas.
- Paginación (NN/g, 2022-09-04): evitar scroll infinito al buscar/comparar o con poco ancho de banda; paginación o «Cargar más». https://www.nngroup.com/articles/infinite-scrolling-tips/
- Móvil (NN/g, 2017-09-17): columna izquierda fija, scroll horizontal con pista, cabeceras fijas, elegir columnas, acordeones. Vista de tarjetas: sin fuente primaria (decisión de diseño). https://www.nngroup.com/articles/mobile-tables/
- shadcn Data Table: TanStack Table, filtrado, paginación, selección, visibilidad de columnas, variante Base UI.

## 3. Formularios, vacíos, carga y error
- NN/g (2016-05-01): una columna, etiqueta encima, sin placeholder como etiqueta, agrupar, reducir y rotular opcionales, errores no solo por color. https://www.nngroup.com/articles/web-form-design/
- GOV.UK: validar al enviar (no al salir del campo, casi nunca al escribir), validar en servidor, resumen de errores arriba con foco + mensajes junto al campo. https://design-system.service.gov.uk/patterns/validation/ · https://design-system.service.gov.uk/components/error-summary/
- shadcn + react-hook-form: Field/FieldError, data-invalid, aria-invalid; modo por defecto onSubmit.
- WCAG 3.3.7 Redundant Entry: no pedir de nuevo datos ya introducidos.
- Estados vacíos (Carbon 2026-08-11; NN/g 2021-09-19): distinguir primer uso / sin resultados / error; título corto positivo, por qué, acción; no mostrar «sin registros» mientras carga; sustituye a la tabla. shadcn `Empty`.
- Carga (NN/g, revisado 2026-09-02): <1 s sin indicador; hasta 10 s skeleton (página) o spinner (módulo); >10 s barra de progreso. https://www.nngroup.com/articles/skeleton-screens/

## 4. Dashboard y KPIs
- Carbon dashboards: lo principal arriba con más contraste y área; limitar métricas; mismo color para el mismo dato. https://carbondesignsystem.com/data-visualization/dashboards/
- Estado / stock bajo (Carbon, 2026-08-12): icono + texto + color; contraste ≥ 3:1 en marcas; máx. 5-6 indicadores; mostrar el de mayor severidad. https://carbondesignsystem.com/patterns/status-indicator-pattern/
- shadcn Chart: Recharts v3, `--chart-*` claro/oscuro, `accessibilityLayer`.
- Tamaño de tarjetas KPI y rango de fechas: sin fuente primaria.

## 5. Accesibilidad
- WCAG 2.2 Recomendación (2024-12-12); WCAG 3.0 borrador (2026-09-10). Cumplir 2.2 AA.
- Tamaño táctil: mínimo AA 24×24 (2.5.8); objetivo 44×44 (Fluent web 44, Android 48; Apple 44 pt).
- 2.4.11 Focus Not Obscured: cabeceras y barras fijas; usar `scroll-padding`.
- 2.5.7 Dragging: alternativa de un toque (subir/bajar).
- Contraste texto ≥ 4.5:1 en claro y oscuro.

## 6. Tendencias visuales (poco confirmado)
- shadcn theming: OKLCH, `:root` / `.dark`, `--radius`, tokens `sidebar-*` y `chart-*`.
- Modo oscuro (Apple): no invertir; colores semánticos; superficies elevadas más claras.
- Reducir movimiento: fundidos en lugar de desplazamientos.
- M3 Expressive y tipografía para back-office: sin pauta primaria confirmada.

## 7. Rendimiento en redes lentas
- INP ≤ 200 ms (malo > 500 ms, p75); LCP ≤ 2,5 s, no lazy-load de la imagen LCP. https://web.dev/articles/inp · https://web.dev/articles/optimize-lcp
- Service worker (Workbox): cache-first para recursos con hash, network-first para la API con respaldo, stale-while-revalidate para datos que toleran desfase.
- Paginación en servidor con páginas pequeñas.
- UI optimista y Save-Data: sin fuente primaria.
