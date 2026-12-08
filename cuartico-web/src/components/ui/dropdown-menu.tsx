import { Menu as MenuPrimitive } from '@base-ui/react/menu'
import { cn } from '@/lib/utils'

/*
 * Menú desplegable (shadcn/ui `DropdownMenu` sobre el `Menu` de Base UI; design system v0.2 §7.8): el menú «⋯» de fila.
 *
 *   <DropdownMenu>
 *     <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={t('products.actions_for', …)} />}>
 *       <Ellipsis aria-hidden="true" />
 *     </DropdownMenuTrigger>
 *     <DropdownMenuContent>
 *       <DropdownMenuLinkItem render={<Link to="…" />}>…</DropdownMenuLinkItem>
 *       <DropdownMenuSeparator />
 *       <DropdownMenuItem onClick={…}>…</DropdownMenuItem>
 *     </DropdownMenuContent>
 *   </DropdownMenu>
 *
 * Base UI pone `aria-haspopup="menu"` y `aria-expanded` en el disparador, `role="menu"` / `menuitem`, el foco itinerante
 * con flechas, Escape (devuelve el foco al «⋯») y Tab (cierra). Lo coloca Floating UI escribiendo `top/left` por CSSOM
 * (permitido por la CSP `style-src 'self'`; no crea `<style>`).
 */

type WithClassName<P> = Omit<P, 'className'> & { className?: string }

const DropdownMenu = MenuPrimitive.Root
const DropdownMenuTrigger = MenuPrimitive.Trigger

/** Panel: alineado al borde final del botón, se voltea hacia arriba si no cabe (Floating UI), mín. 176 px. */
function DropdownMenuContent({
  className,
  align = 'end',
  side = 'bottom',
  sideOffset = 4,
  ...props
}: WithClassName<MenuPrimitive.Popup.Props> & Pick<MenuPrimitive.Positioner.Props, 'align' | 'side' | 'sideOffset'>) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner align={align} side={side} sideOffset={sideOffset} className="z-(--z-modal) outline-none">
        <MenuPrimitive.Popup
          data-slot="dropdown-menu-content"
          className={cn(
            'min-w-44 rounded-md border border-solid border-border bg-popover p-1 text-popover-foreground shadow-md outline-none',
            'transition-opacity duration-(--duration-fast) data-starting-style:opacity-0 data-ending-style:opacity-0',
            'motion-reduce:transition-none',
            className,
          )}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

/** Ítem: icono 16 px + texto; 44 px y 16 px en móvil, 36 px y 14 px desde 768 px; resaltado con `accent`. */
const itemClass = cn(
  'flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-sm border-0 bg-transparent px-2 text-start',
  '[font-family:inherit] text-base text-popover-foreground no-underline outline-none select-none md:min-h-9 md:text-sm',
  'data-highlighted:bg-accent data-highlighted:text-accent-foreground',
  'data-disabled:pointer-events-none data-disabled:opacity-55',
  "[&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg]:text-muted-foreground",
)

function DropdownMenuItem({ className, ...props }: WithClassName<MenuPrimitive.Item.Props>) {
  return <MenuPrimitive.Item data-slot="dropdown-menu-item" className={cn(itemClass, className)} {...props} />
}

/** Ítem que navega (un enlace). Con React Router: `render={<Link to="…" />}`. */
function DropdownMenuLinkItem({ className, ...props }: WithClassName<MenuPrimitive.LinkItem.Props>) {
  return <MenuPrimitive.LinkItem data-slot="dropdown-menu-item" className={cn(itemClass, className)} {...props} />
}

function DropdownMenuSeparator({ className, ...props }: WithClassName<MenuPrimitive.Separator.Props>) {
  return (
    <MenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn('-mx-1 my-1 h-px bg-border', className)}
      {...props}
    />
  )
}

export {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLinkItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
}
