import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { json, networkError, problem } from '../../test/fakeApi'
import { loggedInWithProducts, page, product, ref } from '../../test/productFixtures'
import { renderApp } from '../../test/renderApp'

const LIST = 'GET /api/v1/products'

/** Simula una pantalla de escritorio (≥ 768 px) para ver la tabla en vez de las tarjetas. */
function desktop() {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('min-width: 768px') || query.includes('min-width: 1024px'),
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
}

afterEach(() => {
  vi.unstubAllGlobals()
})

/** Abre el menú «⋯» de una fila y pulsa una de sus acciones (design system v0.2 §7.8). */
async function rowAction(u: ReturnType<typeof userEvent.setup>, product: string, action: string) {
  await u.click(await screen.findByRole('button', { name: `Acciones de «${product}»` }))
  await u.click(await screen.findByRole('menuitem', { name: action }))
}

/** Elige una opción del filtro de estado segmentado (Activos · Inactivos · Todos): un grupo de radios (§7.7). */
async function chooseStatus(u: ReturnType<typeof userEvent.setup>, label: string) {
  await u.click(within(screen.getByRole('radiogroup', { name: 'Estado' })).getByRole('radio', { name: label }))
}

describe('Listado de productos (HU-02)', () => {
  it('por defecto pide activos, página 0, 20, por nombre, y pinta tarjetas en móvil (CA-17, CA-27)', async () => {
    const api = loggedInWithProducts().on(LIST, () =>
      json(200, page([product(), product({ id: 2, name: 'Leche', sku: null, category: ref(6), salePrice: null, salePriceCurrency: null, unit: 'L' })])),
    )
    renderApp('/products')

    const list = await screen.findByRole('list', { name: 'Productos' })
    // Espera a que la lista tenga las 2 tarjetas (no a un instante concreto): robusto bajo carga.
    await waitFor(() => expect(within(list).getAllByRole('article')).toHaveLength(2))
    const cards = within(list).getAllByRole('article')
    expect(within(cards[0]).getByRole('heading', { name: 'Arroz blanco' })).toBeInTheDocument()
    expect(within(cards[0]).getByText('SKU ARR-001 · Alimentos › Granos')).toBeInTheDocument()
    expect(within(cards[0]).getByText('2,50 USD')).toBeInTheDocument()
    expect(within(cards[0]).getByText('0 kg')).toBeInTheDocument()
    expect(within(cards[1]).getByText('Sin SKU · Alimentos › Lácteos')).toBeInTheDocument()
    // Valor vacío: «—» visible pero oculto a lectores, y «Sin definir» solo para lectores (propuesta de Lienzo).
    expect(within(cards[1]).getByText('—')).toHaveAttribute('aria-hidden', 'true')
    expect(within(cards[1]).getByText('Sin definir')).toHaveClass('sr-only')
    expect(await screen.findByText('Mostrando 1–2 de 2')).toBeInTheDocument()

    const q = api.calls(LIST)[0].query
    expect(Object.fromEntries(q)).toEqual({ active: 'true', page: '0', size: '20', sort: 'name,asc' })
  })

  it('las etiquetas de stock no se muestran hasta HU-04, «Inactivo» sí (CA-17)', async () => {
    loggedInWithProducts().on(LIST, () => json(200, page([product(), product({ id: 2, name: 'Viejo', active: false })])))
    renderApp('/products?status=all')
    await screen.findByRole('heading', { name: 'Viejo' })
    expect(screen.queryByText('Sin stock')).not.toBeInTheDocument()
    expect(screen.queryByText('Stock bajo')).not.toBeInTheDocument()
    expect(await screen.findByText('Inactivo')).toBeInTheDocument()
  })

  it('en escritorio, tabla con orden por nombre que se refleja en la URL (CA-21, CA-26)', async () => {
    desktop()
    const api = loggedInWithProducts().on(LIST, () => json(200, page([product()])))
    const { router } = renderApp('/products')

    const table = await screen.findByRole('table')
    expect(within(table).getByRole('columnheader', { name: /Producto/ })).toHaveAttribute('aria-sort', 'ascending')
    await userEvent.setup().click(within(table).getByRole('button', { name: /Ordenar por nombre/ }))

    await waitFor(() => expect(router.state.location.search).toBe('?sort=name%2Cdesc'))
    await waitFor(() => expect(api.calls(LIST).at(-1)!.query.get('sort')).toBe('name,desc'))
  })

  it('la búsqueda espera a que dejes de escribir y va a la URL con replace (CA-18, CA-26)', async () => {
    const api = loggedInWithProducts().on(LIST, () => json(200, page([product()])))
    const { router } = renderApp('/products?page=2')
    await screen.findByRole('heading', { name: 'Arroz blanco' })
    const before = api.calls(LIST).length

    await userEvent.setup().type(screen.getByLabelText('Buscar por nombre o SKU'), 'arr')
    expect(api.calls(LIST)).toHaveLength(before) // aún no: espera 300 ms

    await waitFor(() => expect(router.state.location.search).toBe('?q=arr'))
    expect(router.state.historyAction).toBe('REPLACE')
    await waitFor(() => expect(api.calls(LIST).at(-1)!.query.get('q')).toBe('arr'))
    expect(api.calls(LIST).filter((c) => c.query.get('q') === 'a')).toHaveLength(0) // ni una petición por letra
  })

  it('filtros de estado y categoría (por id); página desde 1 en la URL y desde 0 en la API (CA-19, CA-20)', async () => {
    const api = loggedInWithProducts().on(LIST, () =>
      json(200, page([product()], { totalElements: 45, totalPages: 3 })),
    )
    const { router } = renderApp('/products')
    await screen.findByRole('heading', { name: 'Arroz blanco' })
    const u = userEvent.setup()

    // Filtro segmentado: «Activos» marcado por defecto, siempre una opción marcada (grupo de radios, §7.7)
    expect(screen.getByRole('radio', { name: 'Activos' })).toHaveAttribute('aria-checked', 'true')
    await chooseStatus(u, 'Inactivos')
    expect(screen.getByRole('radio', { name: 'Inactivos' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('radio', { name: 'Activos' })).toHaveAttribute('aria-checked', 'false')
    await waitFor(() => expect(api.calls(LIST).at(-1)!.query.get('active')).toBe('false'))
    await u.selectOptions(await screen.findByLabelText('Categoría'), 'Alimentos › Granos')
    await waitFor(() => expect(api.calls(LIST).at(-1)!.query.get('categoryId')).toBe('5'))

    await u.click(await screen.findByRole('button', { name: 'Página siguiente' })) // móvil: ‹ Página 1 de N › (§7.5)
    await waitFor(() => expect(router.state.location.search).toBe('?cat=5&status=inactive&page=2'))
    await waitFor(() => expect(api.calls(LIST).at(-1)!.query.get('page')).toBe('1'))

    await chooseStatus(u, 'Todos')
    await waitFor(() => expect(api.calls(LIST).at(-1)!.query.has('active')).toBe(false))
  })

  it('catálogo vacío sin filtros: invita a crear el primero', async () => {
    loggedInWithProducts().on(LIST, () => json(200, page([])))
    renderApp('/products')
    expect(await screen.findByRole('heading', { name: 'Todavía no hay productos' })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Nuevo producto' }).length).toBeGreaterThan(0)
  })

  it('sin resultados con búsqueda: aviso de tildes y «Limpiar filtros» vuelve a la vista por defecto', async () => {
    loggedInWithProducts().on(LIST, () => json(200, page([])))
    const { router } = renderApp('/products?q=azucar&status=all')
    expect(await screen.findByRole('heading', { name: 'No hay productos que coincidan con «azucar»' })).toBeInTheDocument()
    expect(screen.getByText(/La búsqueda distingue tildes/)).toBeInTheDocument()

    // A7 (§7.14): en «sin resultados» los chips siguen a la vista, con su propio «Limpiar filtros»
    const chips = screen.getByRole('group', { name: 'Filtros activos:' })
    expect(within(chips).getByRole('button', { name: 'Quitar filtro Búsqueda: «azucar»' })).toBeInTheDocument()
    expect(within(chips).getByRole('button', { name: 'Quitar filtro Estado: Todos' })).toBeInTheDocument()
    await userEvent.setup().click(within(chips).getByRole('button', { name: 'Limpiar filtros' }))
    await waitFor(() => expect(router.state.location.search).toBe(''))
    expect(screen.getByLabelText('Buscar por nombre o SKU')).toHaveValue('')
  })

  it('una página más allá del final (enlace viejo) redirige a la última con datos (CA-20)', async () => {
    const api = loggedInWithProducts().on(LIST, (req) =>
      req.query.get('page') === '8'
        ? json(200, page([], { page: 8, totalElements: 25, totalPages: 2 }))
        : json(200, page([product()], { page: 1, totalElements: 25, totalPages: 2 })),
    )
    const { router } = renderApp('/products?page=9')
    await waitFor(() => expect(router.state.location.search).toBe('?page=2'))
    await screen.findByRole('heading', { name: 'Arroz blanco' })
    expect(api.calls(LIST).at(-1)!.query.get('page')).toBe('1')
  })

  it('error 500: título, detail, código para soporte y «Reintentar»', async () => {
    const api = loggedInWithProducts().on(
      LIST,
      () => problem(500, 'internal.error', 'Error interno del servidor'),
      () => json(200, page([product()])),
    )
    renderApp('/products')
    expect(await screen.findByRole('heading', { name: 'No se pudieron cargar los productos' })).toBeInTheDocument()
    expect(screen.getByText('Error interno del servidor')).toBeInTheDocument()
    expect(screen.getByText('Código para soporte: internal.error')).toBeInTheDocument()

    await userEvent.setup().click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByRole('heading', { name: 'Arroz blanco' })).toBeInTheDocument()
    await waitFor(() => expect(api.calls(LIST)).toHaveLength(2))
  })

  it('error de red: «No pudimos conectar con el servidor»', async () => {
    loggedInWithProducts().on(LIST, networkError)
    renderApp('/products')
    expect(await screen.findByRole('heading', { name: 'No pudimos conectar con el servidor' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeInTheDocument()
  })

  it('sin conexión: alerta persistente', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    loggedInWithProducts().on(LIST, () => json(200, page([product()])))
    renderApp('/products')
    expect(await screen.findByText(/Sin conexión. Los cambios no se guardarán/)).toBeInTheDocument()
  })

  it('OPERATOR no ve Desactivar/Activar (CA-24)', async () => {
    loggedInWithProducts('OPERATOR').on(LIST, () => json(200, page([product()])))
    renderApp('/products')
    await screen.findByRole('heading', { name: 'Arroz blanco' })
    expect(screen.getByRole('link', { name: 'Editar Arroz blanco' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Desactivar/ })).not.toBeInTheDocument()
    // Sin «⋯»: un menú nunca tiene un solo ítem, y «Editar» ya está a todo el ancho de la tarjeta (§7.8, v0.2.2)
    expect(screen.queryByRole('button', { name: /^Acciones de/ })).not.toBeInTheDocument()
  })

  it('OPERATOR en la tabla de escritorio: «Editar» directo en la fila, sin menú «⋯» (§7.5, §7.8)', async () => {
    desktop()
    loggedInWithProducts('OPERATOR').on(LIST, () => json(200, page([product()])))
    renderApp('/products')
    const table = await screen.findByRole('table')
    expect(within(table).queryByRole('button', { name: /^Acciones de/ })).not.toBeInTheDocument()
    // El nombre del producto, oculto a la vista, distingue cada «Editar» para un lector de pantalla.
    const edit = within(table).getByRole('link', { name: 'Editar Arroz blanco' })
    expect(edit).toHaveAttribute('href', '/products/1/edit')
    expect(within(edit).getByText('Arroz blanco')).toHaveClass('sr-only')
  })

  it('el filtro de estado es un grupo de radios: las flechas mueven y eligen (§7.7)', async () => {
    const api = loggedInWithProducts().on(LIST, () => json(200, page([product()])))
    renderApp('/products')
    await screen.findByRole('heading', { name: 'Arroz blanco' })
    const u = userEvent.setup()

    const group = screen.getByRole('radiogroup', { name: 'Estado' })
    expect(within(group).getAllByRole('radio')).toHaveLength(3)
    // Las opciones no marcadas no están en el orden de Tab: se entra al grupo por la marcada.
    expect(within(group).getByRole('radio', { name: 'Inactivos' })).toHaveAttribute('tabindex', '-1')

    within(group).getByRole('radio', { name: 'Activos' }).focus()
    await u.keyboard('{ArrowRight}')
    expect(within(group).getByRole('radio', { name: 'Inactivos' })).toHaveFocus()
    await waitFor(() => expect(within(group).getByRole('radio', { name: 'Inactivos' })).toHaveAttribute('aria-checked', 'true'))
    await waitFor(() => expect(api.calls(LIST).at(-1)!.query.get('active')).toBe('false'))
  })

  it('dos flechas seguidas (ida y vuelta) dejan marcada la opción de partida; pulsar la marcada no navega (§7.7)', async () => {
    const api = loggedInWithProducts().on(LIST, () => json(200, page([product()])))
    const { router } = renderApp('/products')
    await screen.findByRole('heading', { name: 'Arroz blanco' })
    const u = userEvent.setup()
    const group = screen.getByRole('radiogroup', { name: 'Estado' })

    // Sin esperar a que React pinte entre una y otra: así llegaban las flechas en el navegador real.
    within(group).getByRole('radio', { name: 'Activos' }).focus()
    await u.keyboard('{ArrowRight}{ArrowLeft}')
    // La ida sí llegó a pedir inactivos…
    await waitFor(() => expect(api.calls(LIST).some((c) => c.query.get('active') === 'false')).toBe(true))
    // …y la vuelta deja «Activos» marcado y la URL limpia (los activos ya están en la caché: no hace falta pedirlos).
    await waitFor(() => expect(within(group).getByRole('radio', { name: 'Activos' })).toHaveAttribute('aria-checked', 'true'))
    expect(within(group).getByRole('radio', { name: 'Activos' })).toHaveFocus()
    await waitFor(() => expect(router.state.location.search).toBe(''))

    // Pulsar la opción ya marcada no cambia nada (ni añade una entrada al historial).
    const key = router.state.location.key
    await u.click(within(group).getByRole('radio', { name: 'Activos' }))
    expect(router.state.location.key).toBe(key)
  })

  it('el estado siempre a la vista: «Activo» e «Inactivo» en cada tarjeta (design system v0.2 §7.6)', async () => {
    loggedInWithProducts().on(LIST, () => json(200, page([product(), product({ id: 2, name: 'Viejo', active: false })])))
    renderApp('/products?status=all')
    const list = await screen.findByRole('list', { name: 'Productos' })
    await waitFor(() => expect(within(list).getAllByRole('article')).toHaveLength(2))
    const [on, off] = within(list).getAllByRole('article')
    expect(within(on).getByText('Activo')).toBeInTheDocument()
    expect(within(off).getByText('Inactivo')).toBeInTheDocument()
  })

  it('ADMIN desactiva con confirmación que muestra el stock, y «Deshacer» lo reactiva (CA-13, CA-14)', async () => {
    const withStock = product({ stock: { onHand: 12.5, reserved: 2, available: 10.5, averageCost: 1.2, costCurrency: 'USD' } })
    const api = loggedInWithProducts()
      .on(LIST, () => json(200, page([withStock])))
      .on('POST /api/v1/products/1/deactivate', () => json(200, { ...withStock, active: false, version: 1 }))
      .on('POST /api/v1/products/1/activate', () => json(200, { ...withStock, active: true, version: 2 }))
    renderApp('/products')
    const u = userEvent.setup()

    await rowAction(u, 'Arroz blanco', 'Desactivar')
    const dialog = await screen.findByRole('alertdialog', { name: '¿Desactivar «Arroz blanco»?' })
    expect(within(dialog).getByText('Todavía tiene stock: 12,5 kg físico y 2 kg reservado.')).toBeInTheDocument()
    expect(api.calls('POST /api/v1/products/1/deactivate')).toHaveLength(0) // nada sin confirmar

    await u.click(within(dialog).getByRole('button', { name: 'Desactivar' }))
    expect(await screen.findByText('«Arroz blanco» desactivado.')).toBeInTheDocument()
    await waitFor(() => expect(api.calls('POST /api/v1/products/1/deactivate')).toHaveLength(1))

    await u.click(screen.getByRole('button', { name: 'Deshacer' }))
    await waitFor(() => expect(api.calls('POST /api/v1/products/1/activate')).toHaveLength(1))
  })

  it('cancelar la confirmación no desactiva', async () => {
    const api = loggedInWithProducts().on(LIST, () => json(200, page([product()])))
    renderApp('/products')
    const u = userEvent.setup()
    await rowAction(u, 'Arroz blanco', 'Desactivar')
    const dialog = await screen.findByRole('alertdialog')
    expect(within(dialog).queryByText(/Todavía tiene stock/)).not.toBeInTheDocument() // sin stock: sin aviso
    await u.click(within(dialog).getByRole('button', { name: 'Cancelar' }))
    expect(api.calls('POST /api/v1/products/1/deactivate')).toHaveLength(0)
  })

  it('ADMIN en la tabla de escritorio: el «⋯» de la fila ofrece «Editar» y «Desactivar» (CA-24, §7.8)', async () => {
    desktop()
    loggedInWithProducts().on(LIST, () => json(200, page([product()])))
    renderApp('/products')
    const table = await screen.findByRole('table')
    await userEvent.setup().click(within(table).getByRole('button', { name: 'Acciones de «Arroz blanco»' }))
    const menu = await screen.findByRole('menu')
    expect(within(menu).getByRole('menuitem', { name: 'Editar' })).toHaveAttribute('href', '/products/1/edit')
    expect(within(menu).getByRole('menuitem', { name: 'Desactivar' })).toBeInTheDocument()
  })

  it('cancelar la confirmación devuelve el foco al «⋯» de la fila (§7.10)', async () => {
    desktop()
    loggedInWithProducts().on(LIST, () => json(200, page([product()])))
    renderApp('/products')
    const u = userEvent.setup()
    await rowAction(u, 'Arroz blanco', 'Desactivar')
    const dialog = await screen.findByRole('alertdialog')
    await u.click(within(dialog).getByRole('button', { name: 'Cancelar' }))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
    await waitFor(() => expect(screen.getByRole('button', { name: 'Acciones de «Arroz blanco»' })).toHaveFocus())
  })

  it('activar un inactivo no pide confirmación', async () => {
    const off = product({ active: false })
    const api = loggedInWithProducts()
      .on(LIST, () => json(200, page([off])))
      .on('POST /api/v1/products/1/activate', () => json(200, { ...off, active: true, version: 1 }))
    renderApp('/products?status=inactive')
    await rowAction(userEvent.setup(), 'Arroz blanco', 'Activar')
    expect(await screen.findByText('«Arroz blanco» activado.')).toBeInTheDocument()
    await waitFor(() => expect(api.calls('POST /api/v1/products/1/activate')).toHaveLength(1))
  })

  it('HU-15 CA-27: Tipo acota las categorías (inactivas marcadas) y quita la elegida si no es del tipo', async () => {
    const api = loggedInWithProducts().on(LIST, () => json(200, page([product()])))
    const { router } = renderApp('/products?cat=5')
    await screen.findByRole('heading', { name: 'Arroz blanco' })
    const cat = screen.getByLabelText('Categoría')
    await waitFor(() => expect(cat).toHaveValue('5'))
    expect(within(cat).getByRole('option', { name: 'Alimentos › Confituras (inactiva)' })).toBeInTheDocument()
    expect(within(cat).getByRole('option', { name: 'Ropa' })).toBeInTheDocument()
    const u = userEvent.setup()

    await u.selectOptions(screen.getByLabelText('Tipo'), 'FOOD') // Granos es de alimentos: se mantiene
    await waitFor(() => expect(router.state.location.search).toBe('?type=FOOD&cat=5'))
    expect(within(cat).queryByRole('option', { name: 'Ropa' })).not.toBeInTheDocument()

    await u.selectOptions(screen.getByLabelText('Tipo'), 'CLOTHING') // Granos no es ropa: se quita
    await waitFor(() => expect(router.state.location.search).toBe('?type=CLOTHING'))
    await waitFor(() => expect(api.calls(LIST).at(-1)!.query.get('type')).toBe('CLOTHING'))
    expect(api.calls(LIST).at(-1)!.query.has('categoryId')).toBe(false)
  })

  it('HU-15 CA-27: enlace antiguo con texto (?cat=Granos) o id inexistente → todas', async () => {
    const api = loggedInWithProducts().on(LIST, () => json(200, page([product()])))
    const { router } = renderApp('/products?cat=Granos')
    await screen.findByRole('heading', { name: 'Arroz blanco' })
    expect(api.calls(LIST)[0].query.has('categoryId')).toBe(false)
    await router.navigate('/products?cat=999')
    await waitFor(() => expect(router.state.location.search).toBe(''))
  })

  it('TT-14: ?page absurda va a la primera página sin error', async () => {
    const api = loggedInWithProducts().on(LIST, () => json(200, page([product()])))
    renderApp('/products?page=99999999999')
    await screen.findByRole('heading', { name: 'Arroz blanco' })
    expect(api.calls(LIST)[0].query.get('page')).toBe('0')
  })

  it('HU-15: columna «Categoría» en escritorio ancho, con la ruta en inglés si la interfaz está en inglés', async () => {
    desktop()
    loggedInWithProducts().on(LIST, () => json(200, page([product()])))
    renderApp('/products')
    const table = await screen.findByRole('table')
    expect(within(table).getByRole('columnheader', { name: 'Categoría' })).toBeInTheDocument()
    expect(within(table).getByRole('cell', { name: 'Alimentos › Granos' })).toBeInTheDocument()
    const i18n = (await import('../../i18n')).default
    await i18n.changeLanguage('en')
    expect(await within(table).findByRole('cell', { name: 'Food › Grains' })).toBeInTheDocument()
  })
})

describe('Listado de productos: design system v0.3 (A)', () => {
  it('A4: chips de filtros activos; cada «×» quita su filtro (§7.17)', async () => {
    loggedInWithProducts().on(LIST, () => json(200, page([product()])))
    const { router } = renderApp('/products?type=FOOD&cat=5&status=inactive')
    const chips = await screen.findByRole('group', { name: 'Filtros activos:' })
    expect(within(chips).getByRole('button', { name: 'Quitar filtro Tipo: Alimentos' })).toBeInTheDocument()
    expect(await within(chips).findByRole('button', { name: 'Quitar filtro Categoría: Alimentos › Granos' })).toBeInTheDocument()
    expect(within(chips).getByRole('button', { name: 'Quitar filtro Estado: Inactivos' })).toBeInTheDocument()

    await userEvent.setup().click(within(chips).getByRole('button', { name: 'Quitar filtro Estado: Inactivos' }))
    await waitFor(() => expect(router.state.location.search).toBe('?type=FOOD&cat=5'))
  })

  it('A5: en móvil «Filtros (n)» pliega tipo, categoría y estado, y dice cuántos hay activos (D8)', async () => {
    loggedInWithProducts().on(LIST, () => json(200, page([product()])))
    renderApp('/products?type=FOOD&status=all')
    const toggle = await screen.findByRole('button', { name: 'Filtros, 2 activos' })
    expect(toggle).toHaveTextContent('Filtros (2)')
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await userEvent.setup().click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
  })

  it('A7: en el primer uso no hay chips (§7.14)', async () => {
    loggedInWithProducts().on(LIST, () => json(200, page([])))
    renderApp('/products')
    await screen.findByRole('heading', { name: 'Todavía no hay productos' })
    expect(screen.queryByRole('group', { name: 'Filtros activos:' })).not.toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Paginación' })).not.toBeInTheDocument()
  })

  it('A6: paginación numerada en escritorio; al cambiar de página el foco va al h1 (§7.5)', async () => {
    desktop()
    loggedInWithProducts().on(LIST, () => json(200, page([product()], { totalElements: 45 })))
    const { router } = renderApp('/products')
    const nav = await screen.findByRole('navigation', { name: 'Paginación' })
    expect(within(nav).getByRole('button', { name: 'Página 1' })).toHaveAttribute('aria-current', 'page')
    expect(within(nav).getByRole('button', { name: 'Página 3' })).not.toHaveAttribute('aria-current')
    expect(within(nav).getByRole('button', { name: /Anterior/ })).toBeDisabled()

    await userEvent.setup().click(within(nav).getByRole('button', { name: 'Página 2' }))
    await waitFor(() => expect(router.state.location.search).toBe('?page=2'))
    expect(screen.getByRole('heading', { level: 1, name: 'Productos' })).toHaveFocus()
  })
})
