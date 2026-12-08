/*
 * Clases de Tailwind que comparten las piezas del esqueleto (barra lateral, barra superior, barra inferior).
 * Son solo cadenas de texto: viven aquí para no repetirlas y para que un cambio de aspecto se haga en un sitio.
 * Sin Preflight (el reset de Tailwind llega en la fase 6), así que listas y botones se "limpian" a mano
 * (`list-none m-0 p-0`, `border-0 bg-transparent`…).
 */

/** Foco de teclado sobre la barra teal: ámbar `sidebar-ring` (el `ring` normal no llega a 3:1 sobre teal oscuro). */
export const sidebarFocus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar-ring'

/** Botón de icono (sol/luna) sobre la barra teal: texto claro, hover `sidebar-accent`, foco ámbar. */
export const sidebarIconButton = [
  'text-sidebar-foreground enabled:hover:bg-sidebar-accent enabled:hover:text-sidebar-accent-foreground',
  'focus-visible:outline-sidebar-ring',
].join(' ')

/** Lista sin viñetas ni márgenes. */
export const listReset = 'm-0 grid list-none gap-0.5 p-0'

/** Ítem de la barra lateral: 40 px, 14 px 500; en 768–1023 solo el icono centrado, desde 1024 icono + texto. */
export const sidebarItem = [
  'relative flex min-h-10 w-full items-center justify-center gap-2.5 rounded-md px-2.5 lg:justify-start',
  'text-sm font-medium text-sidebar-foreground no-underline',
  'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
  sidebarFocus,
].join(' ')

/** Botón redondo que contiene el avatar (abre la hoja «Cuenta»). */
export const avatarButton = [
  'grid size-control shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0',
  sidebarFocus,
].join(' ')
