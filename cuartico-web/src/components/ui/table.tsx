import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/*
 * Tabla (shadcn/ui `Table`; design system v0.2 §7.5): `<table>` semántica, pensada para ir DENTRO de una `Card`.
 * Cabecera de 44 px en 14 px 500 `muted-foreground`; celdas de 14 px con 12 × 16 px; divisores `border`; hover de fila
 * `muted/50` (solo con ratón: `hover:` de Tailwind v4). Los números van a la derecha con `tabular-nums` (`text-end`).
 * Sin Preflight, el `border-collapse` y los bordes se ponen aquí a mano.
 */

function Table({ className, ...props }: ComponentProps<'table'>) {
  return (
    <div data-slot="table-container" className="relative w-full overflow-x-auto">
      <table data-slot="table" className={cn('w-full border-collapse text-sm', className)} {...props} />
    </div>
  )
}

function TableHeader({ className, ...props }: ComponentProps<'thead'>) {
  return <thead data-slot="table-header" className={className} {...props} />
}

function TableBody({ className, ...props }: ComponentProps<'tbody'>) {
  return <tbody data-slot="table-body" className={cn('[&_tr:last-child>td]:border-b-0', className)} {...props} />
}

function TableRow({ className, ...props }: ComponentProps<'tr'>) {
  return <tr data-slot="table-row" className={cn('hover:bg-muted/50', className)} {...props} />
}

function TableHead({ className, ...props }: ComponentProps<'th'>) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        'h-11 border-0 border-b border-solid border-border px-4 text-start align-middle font-medium whitespace-nowrap text-muted-foreground',
        className,
      )}
      {...props}
    />
  )
}

function TableCell({ className, ...props }: ComponentProps<'td'>) {
  return (
    <td
      data-slot="table-cell"
      className={cn('border-0 border-b border-solid border-border px-4 py-3 align-middle', className)}
      {...props}
    />
  )
}

function TableCaption({ className, ...props }: ComponentProps<'caption'>) {
  return <caption data-slot="table-caption" className={className} {...props} />
}

export { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow }
