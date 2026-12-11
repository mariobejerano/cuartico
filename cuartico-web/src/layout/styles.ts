/*
 * Clases de Tailwind que comparten las piezas del esqueleto (barra lateral, barra superior, barra inferior).
 * Son solo cadenas de texto: viven aquí para no repetirlas y para que un cambio de aspecto se haga en un sitio.
 * Desde la fase 6 Preflight (el reset de Tailwind) ya quita viñetas, márgenes, bordes y la fuente propia de los
 * botones: aquí solo queda lo que es de Cuartico.
 */

/** Foco de teclado sobre la barra teal: ámbar `sidebar-ring` (el `ring` normal no llega a 3:1 sobre teal oscuro). */
export const sidebarFocus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar-ring'

/** Botón de icono (sol/luna) sobre la barra teal: texto claro, hover `sidebar-accent`, foco ámbar. */
export const sidebarIconButton = [
  'text-sidebar-foreground enabled:hover:bg-sidebar-accent enabled:hover:text-sidebar-accent-foreground',
  'focus-visible:outline-sidebar-ring',
].join(' ')

/** Lista de enlaces de la barra lateral (las viñetas y los márgenes ya los quita Preflight). */
export const navList = 'grid gap-0.5'

/** Ítem de la barra lateral: 40 px, 14 px 500; en 768–1023 solo el icono centrado, desde 1024 icono + texto. */
export const sidebarItem = [
  'relative flex min-h-10 w-full items-center justify-center gap-2.5 rounded-md px-2.5 lg:justify-start',
  'text-sm font-medium text-sidebar-foreground no-underline',
  'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
  sidebarFocus,
].join(' ')

/** Botón redondo que contiene el avatar (abre la hoja «Cuenta»). */
export const avatarButton = [
  'grid size-control shrink-0 cursor-pointer place-items-center rounded-full bg-transparent',
  sidebarFocus,
].join(' ')
