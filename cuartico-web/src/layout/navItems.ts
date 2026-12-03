import { House, ListTree, Package, type LucideIcon } from 'lucide-react'

export interface NavItem {
  to: string
  labelKey: string
  /** Icono de lucide-react (un componente: se pinta como `<item.icon />`). */
  icon: LucideIcon
}

/** Destinos del menú: barra lateral y barra inferior (CA-24). */
export const NAV_ITEMS: NavItem[] = [
  { to: '/', labelKey: 'nav.home', icon: House },
  { to: '/products', labelKey: 'nav.products', icon: Package },
]

/**
 * Módulos ocasionales («Gestión»), solo ADMIN (HU-15 CA-25, D-4): en la barra lateral debajo de Productos y, en móvil,
 * dentro de la hoja «Más». «Usuarios» llegará con HU-14.
 */
export const MANAGE_ITEMS: NavItem[] = [{ to: '/categories', labelKey: 'nav.categories', icon: ListTree }]
