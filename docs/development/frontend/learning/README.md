# Guía de aprendizaje del frontend (para quien viene de Java/Spring)

Responsable: Forja-Front. Cada tema explica **qué es**, **por qué lo usamos** y **dónde está en el código** de `cuartico-web/`.
Se amplía con cada historia. Orden recomendado de lectura: de arriba abajo.

| # | Tema | Sprint |
|---|---|---|
| 1 | [Cómo se sirve una web React](#1-cómo-se-sirve-una-web-react-spa) | 1 |
| 2 | [Componentes y JSX](#2-componentes-y-jsx) | 1 |
| 3 | [Props](#3-props) | 1 |
| 4 | [Estado (`useState`)](#4-estado-usestate) | 1 |
| 5 | [Efectos (`useEffect`)](#5-efectos-useeffect) | 1 |
| 6 | [Hooks personalizados y almacenes externos](#6-hooks-personalizados-y-almacenes-fuera-de-react) | 1 |
| 7 | [Rutas (React Router)](#7-rutas-react-router) | 1 |
| 8 | [Peticiones a la API y TanStack Query](#8-peticiones-a-la-api-y-tanstack-query) | 1 |
| 9 | [Formularios (React Hook Form + Zod)](#9-formularios-react-hook-form--zod) | 1 |
| 10 | [Traducciones (react-i18next)](#10-traducciones-react-i18next) | 1 |
| 11 | [La sesión: tokens, 401 y varias pestañas](#11-la-sesión-tokens-401-y-varias-pestañas) | 1 |
| 12 | [Tests (Vitest + Testing Library)](#12-tests-vitest--testing-library) | 1 |
| 13 | [Build y despliegue](#13-build-y-despliegue) | 1 |
| 14 | [Leer datos con caché (`useQuery`)](#14-leer-datos-con-caché-usequery) | 1 (HU-02) |
| 15 | [Mutaciones e invalidación de la caché](#15-mutaciones-e-invalidación-de-la-caché) | 1 (HU-02) |
| 16 | [Estado en la URL (búsqueda, filtros, página)](#16-estado-en-la-url-búsqueda-filtros-página) | 1 (HU-02) |
| 17 | [Formularios de verdad: validación, errores del servidor y «¿descartar?»](#17-formularios-de-verdad-validación-errores-del-servidor-y-descartar) | 1 (HU-02) |
| 18 | [Contexto: los avisos (toasts)](#18-contexto-los-avisos-toasts) | 1 (HU-02) |
| 19 | [Componentes recursivos: el árbol de categorías](#19-componentes-recursivos-el-árbol-de-categorías) | 2 (HU-15) |
| 20 | [Selects dependientes: un campo decide los demás](#20-selects-dependientes-un-campo-decide-los-demás) | 2 (HU-15) |
| 21 | [Validación que depende del contexto (esquemas "fábrica")](#21-validación-que-depende-del-contexto-esquemas-fábrica) | 2 (HU-15) |
| 22 | [Diálogos que se montan al abrirse](#22-diálogos-que-se-montan-al-abrirse) | 2 (HU-15) |
| 23 | [Permisos en la interfaz: «No tienes acceso»](#23-permisos-en-la-interfaz-no-tienes-acceso) | 2 (HU-15) |
| 24 | [Listas dinámicas dentro de un formulario (`useFieldArray`)](#24-listas-dinámicas-dentro-de-un-formulario-usefieldarray) | 2 (HU-16) |
| 25 | [Dos ritmos de guardado en la misma pantalla](#25-dos-ritmos-de-guardado-en-la-misma-pantalla) | 2 (HU-16) |
| 26 | [Componentes de presentación y componentes con estado propio](#26-componentes-de-presentación-y-componentes-con-estado-propio) | 2 (HU-16) |
| 27 | [Mover el foco después de pintar](#27-mover-el-foco-después-de-pintar) | 2 (HU-16) |
| 28 | [«Deshacer» en vez de «¿Seguro?»](#28-deshacer-en-vez-de-seguro) | 2 (HU-16) |
| 29 | [Tailwind CSS, cascade layers y shadcn/ui](#29-tailwind-css-cascade-layers-y-shadcnui) | 3 (TT-19) |
| 30 | [Tokens de diseño, tema claro/oscuro y el botón sol/luna](#30-tokens-de-diseño-tema-clarooscuro-y-el-botón-solluna-tt-19-fase-1) | 3 (TT-19) |
| 31 | [El esqueleto del panel: layout responsive, identidad de elementos y hojas](#31-el-esqueleto-del-panel-layout-responsive-identidad-de-elementos-y-hojas-tt-19-fase-2) | 3 (TT-19) |
| 32 | [Pantallas de acceso: composición, enlaces con aspecto de botón y pseudo-elementos](#32-pantallas-de-acceso-composición-enlaces-con-aspecto-de-botón-y-pseudo-elementos-tt-19-fase-3) | 3 (TT-19) |
| 33 | [Menús, portales, controles segmentados y diálogos con el rol justo](#33-menús-portales-controles-segmentados-y-diálogos-con-el-rol-justo-tt-19-fase-4) | 3 (TT-19) |

---

## 1. Cómo se sirve una web React (SPA)
**Qué es.** Una *Single Page Application*: el servidor entrega **un solo** `index.html` casi vacío (`<div id="root">`) y
un archivo JavaScript. Ese JavaScript pinta toda la interfaz en el navegador y cambia de "pantalla" sin recargar.

**Analogía.** En Spring MVC con Thymeleaf el servidor genera el HTML de cada página. Aquí el servidor solo sirve archivos
estáticos (como servir `/static`), y el "controller" que decide qué mostrar vive en el navegador.

**Consecuencia práctica.** Si alguien recarga `/products`, el servidor no tiene ese archivo: hay que decirle "para
cualquier ruta, devuelve `index.html`" (el *rewrite* `/* → /index.html` de Render). Luego React lee la URL y pinta Productos.

**En el código.** `index.html` → `src/main.tsx` (el `main` de la app) → `src/app/App.tsx`.

## 2. Componentes y JSX
**Qué es.** Un componente es **una función que devuelve lo que hay que pintar**. Ese "lo que hay que pintar" se escribe en
JSX, una sintaxis parecida a HTML dentro de TypeScript.

```tsx
function Greeting() {
  return <h1>Hola</h1>
}
// se usa como una etiqueta: <Greeting />
```

**Analogía.** Una clase con un único método `render()`; React la llama cada vez que algo cambia y compara el resultado con
lo que ya hay en pantalla para tocar solo lo distinto.

**Diferencias con HTML:** `className` en vez de `class`, `htmlFor` en vez de `for`, y `{expresión}` para meter valores de
TypeScript: `<p>{user.fullName}</p>`. React **escapa** siempre lo que metes entre llaves (por eso no hay XSS por pintar
un nombre); la única puerta trasera es `dangerouslySetInnerHTML`, que tenemos prohibida por ESLint.

**En el código.** `src/components/Alert.tsx` es un componente pequeño; `src/features/login/LoginPage.tsx`, uno grande.

## 3. Props
**Qué es.** Los parámetros de un componente. Llegan como un objeto y **no se modifican** dentro.

```tsx
function Alert({ variant, children }: { variant: 'info' | 'danger'; children: ReactNode }) {
  return <div className={`c-alert c-alert--${variant}`}>{children}</div>
}
<Alert variant="danger">No pudimos conectar</Alert>
```

**Analogía.** Parámetros del constructor de un objeto inmutable (`record`). `children` es "lo que va entre las etiquetas".
Si un padre cambia una prop, React vuelve a llamar al hijo con la nueva: no se "setea" nada.

## 4. Estado (`useState`)
**Qué es.** Datos que un componente **recuerda entre pintadas** y que, al cambiar, provocan que se vuelva a pintar.

```tsx
const [showPassword, setShowPassword] = useState(false)
<button onClick={() => setShowPassword((v) => !v)}>{showPassword ? 'Ocultar' : 'Mostrar'}</button>
```

**Analogía.** Un campo privado de la clase, pero que **solo** se cambia con su *setter*; el setter además avisa a React de
que hay que repintar. Nunca se asigna directamente (`showPassword = true` no haría nada visible).

**Regla.** Guardar el mínimo: lo que se puede calcular a partir de otra cosa se calcula al pintar (p. ej. `busy` en el login).

## 5. Efectos (`useEffect`)
**Qué es.** Código que se ejecuta **después** de pintar, para hablar con el "mundo exterior" (red, `document.title`, el DOM).

```tsx
useEffect(() => {
  wakeServer()               // al montar la pantalla de login: despertar Render (CA-7)
}, [])                       // [] = solo al montar. Con [x], cada vez que cambie x
```
Si devuelve una función, esa función es la limpieza (al desmontar o antes de repetir).

**Analogía.** Callbacks de ciclo de vida: `@PostConstruct` (al montar) y `@PreDestroy` (la limpieza). La lista de
dependencias dice "vuelve a ejecutarte si cambia alguno de estos valores".

**Ojo.** En desarrollo React (modo `StrictMode`) monta, desmonta y vuelve a montar a propósito, para destapar efectos sin
limpieza. Por eso la sesión arranca con `bootstrapOnce()`.

**En el código.** `AuthProvider.tsx` (arranque de la sesión), `AppLayout.tsx` (precarga de la hoja «Cuenta» tras pintar),
`useDocumentTitle.ts` (título de la pestaña).

## 6. Hooks personalizados y almacenes fuera de React
**Qué es un hook.** Una función que empieza por `use` y que usa otros hooks. Sirve para **reutilizar lógica** entre
componentes. Regla: solo se llaman en el cuerpo del componente, nunca dentro de un `if` o un bucle.

```tsx
export function useDocumentTitle(key: string) {
  const { t } = useTranslation()
  useEffect(() => { document.title = t(key) }, [t, key])
}
// en cualquier página: useDocumentTitle('home.page_title')
```

**Analogía.** Un servicio reutilizable que cada componente "inyecta" llamándolo.

**Almacenes externos.** La sesión (`auth/session.ts`) y el aviso de servidor lento (`api/netStatus.ts`) son **TypeScript
puro**: un estado + una lista de suscriptores (patrón *Observer*). Los componentes se conectan con
`useSyncExternalStore(subscribe, getState)`, que repinta al recibir el aviso. Ventaja: la lógica no depende de React y
la podremos usar tal cual en React Native. Es como tener la lógica en un `@Service` y que el controller solo lo use.

**En el código.** `auth/useSession.ts`, `components/ServerWakingNotice.tsx`.

## 7. Rutas (React Router)
**Qué es.** Una tabla "URL → componente" que se resuelve en el navegador.

```tsx
export const routes = [
  { path: '/login', element: <GuestOnly><LoginPage /></GuestOnly> },
  { element: <RequireAuth />, children: [            // todo lo de dentro exige sesión
      { element: <AppLayout />, children: [            // esqueleto común (barra lateral, inferior…)
          { index: true, element: <HomePage /> },      // "/"
          { path: 'products', element: <ProductsListPage /> },
          { path: '*', element: <NotFoundPage /> },     // 404
      ] },
  ] },
]
```

**Analogías.**
- La tabla de rutas ≈ los `@GetMapping`.
- `RequireAuth` ≈ un filtro de Spring Security que exige estar autenticado; `RequireRole` ≈ `@PreAuthorize` (solo para
  ocultar cosas; la seguridad real es el 403 del backend).
- `<Outlet />` es el hueco donde se pinta la ruta hija (como un `layout:fragment` de Thymeleaf).
- `<Navigate to="/login" />` ≈ `return "redirect:/login"`.

**Carga diferida.** `lazy(() => import('../pages/HomePage'))` hace que el código de esa página se descargue solo al
visitarla: el primer arranque descarga menos (importante con datos móviles caros).

**Ruta de retorno segura (CA-6).** `/login?redirect=/products?q=arroz` vuelve a donde iba, pero `auth/redirect.ts`
**rechaza** cualquier cosa que no sea una ruta interna (`//evil.com`, `https://…`, `javascript:`…). Si no, alguien podría
mandar un enlace de nuestro login que, tras entrar, lleve a una web falsa (redirección abierta).

## 8. Peticiones a la API y TanStack Query
**El cliente (`api/client.ts`).** Envuelve `fetch` (el "RestTemplate" del navegador) y añade lo que toda petición necesita:
URL base, `Accept-Language`, `Authorization`, el aviso a los 5 s, el corte a los 90 s (`AbortController`), y convierte el
ProblemDetail del backend en un `ApiError` con `kind` (`http`, `network`, `session_ended`), `status`, `code` y `detail`.
Las pantallas deciden por `code`, nunca por el texto: igual que en el backend.

**TanStack Query.** Gestiona el **estado** de las llamadas: "cargando", "error", "datos", caché y cancelación. En el login
usamos `useMutation` (para operaciones que cambian algo):

```tsx
const login = useMutation({ mutationFn: (f) => session.login(f.username, f.password), onError: … })
login.mutate(form)        // lanza la llamada
login.isPending           // true mientras espera → botón deshabilitado y «Entrando…»
```
Para leer datos usamos `useQuery`: ver el [tema 14](#14-leer-datos-con-caché-usequery).

## 9. Formularios (React Hook Form + Zod)
**Zod** define las reglas, como un DTO con Bean Validation, y de ahí sale el tipo TypeScript:

```ts
export const loginSchema = z.object({
  username: z.string().trim().min(1, 'login.username_required'),   // ≈ @NotBlank(message = "{…}")
  password: z.string().min(1, 'login.password_required'),
})
export type LoginForm = z.infer<typeof loginSchema>                  // el tipo se deduce: una sola fuente de verdad
```

**React Hook Form** conecta los `<input>` con ese esquema: `register('username')` engancha el campo, `handleSubmit(onSubmit)`
valida y **solo** llama a `onSubmit` si todo es válido (por eso con campos vacíos no se llama a la API, CA-3), y
`formState.errors` trae los errores para pintarlos. El mensaje de Zod es una **clave** de traducción, no un texto.

## 10. Traducciones (react-i18next)
Igual que `messages_es.properties`: los textos viven en `src/i18n/locales/es.json` y `en.json`, y el componente pide
`t('login.submit')`. Con variables: `t('nav.account', { name })` y en el JSON `"Cuenta de {{name}}"`.
Cambiar de idioma (`changeLanguage('en')`) repinta todo lo que usa `t` sin recargar; la elección se guarda en
`localStorage` (`cuartico.lang`). El cliente HTTP manda el idioma en `Accept-Language` para que el backend traduzca su `detail`.

**Regla de oro.** En el estado se guardan claves (o el `detail` de la API), no textos traducidos: así un error ya visible
cambia de idioma al cambiar el selector.

## 11. La sesión: tokens, 401 y varias pestañas
**Dónde vive cada token (ADR-001).** El *access token* (15 min) solo en una variable en memoria: si alguien recarga, se
pierde y no pasa nada. El *refresh token* (7 días) en `localStorage`, para que recargar o abrir otra pestaña no pida la
contraseña: al arrancar se canjea por un access nuevo (`/auth/refresh`).

**401 → renovar y repetir.** Si una petición recibe 401 (access caducado), el cliente pide un par nuevo y la repite
**una sola vez**. Si llegan varias 401 a la vez, todas esperan a **la misma** renovación (*single-flight*: una promesa
compartida, como un `CompletableFuture` que reutilizan varios hilos).

**Varias pestañas.** El backend rota el refresh en cada uso y, si recibe uno ya usado, cierra **todas** las sesiones
(sospecha de robo). Dos pestañas renovando a la vez con el mismo refresh lo dispararían. Solución: la **Web Locks API**,
`navigator.locks.request('cuartico-refresh', tarea)`, que es un `synchronized` compartido por todas las pestañas del sitio.
Dentro del bloqueo se lee el refresh **de `localStorage`** (nunca de una copia), así la segunda pestaña usa el que la
primera acaba de recibir.

**Logout en otra pestaña.** El navegador lanza el evento `storage` en las demás pestañas cuando una cambia `localStorage`;
si el refresh desaparece, esas pestañas pasan a anónimas y van al login.

**Red mala.** Si `/auth/refresh` falla por red, **no** se borra nada (puede que el servidor sí rotara el token): se
reintenta una vez enseguida y, si sigue fallando, se ofrece «Reintentar». Solo un **401** de `/auth/refresh` termina la sesión.

**En el código.** `auth/tokens.ts`, `auth/lock.ts`, `auth/session.ts`, `api/client.ts` (ver la tabla del
[README](../README.md#sesión-y-tokens-hu-01-adr-001)).

## 12. Tests (Vitest + Testing Library)
**Vitest** ≈ JUnit (`describe`/`it`/`expect`). **Testing Library** monta componentes en un navegador simulado (jsdom) y los
usa **como un usuario**: busca por rol y texto visible, escribe y hace clic.

```tsx
renderApp('/login')                                            // monta la app en esa URL
await userEvent.type(screen.getByLabelText('Usuario'), 'daniel')
await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
expect(await screen.findByRole('alert')).toHaveTextContent('Usuario o contraseña incorrectos')
```
La API se simula con `src/test/fakeApi.ts`: es MockMvc al revés (falseamos el servidor, no el cliente) y guarda las
peticiones para comprobarlas (p. ej. que con campos vacíos **no** hubo ninguna). `getBy…` falla si no está; `findBy…`
espera a que aparezca (las cosas asíncronas); `queryBy…` devuelve `null` si no está.

## 13. Build y despliegue
`npm run build` comprueba tipos (`tsc -b`, como compilar con `javac`) y **Vite** junta y minimiza todo en `dist/`:
un `index.html`, JS y CSS con un *hash* en el nombre (caché eterna segura: si cambia el contenido, cambia el nombre).
Las variables `VITE_*` se **incrustan** en el JavaScript al compilar: son públicas, nunca secretos. `dist/` se publica
como sitio estático en Render con el *rewrite* del SPA.

## 14. Leer datos con caché (`useQuery`)
**Qué es.** `useQuery` pide datos a la API y te da su estado: `isPending` (aún no hay datos), `isError`/`error`, `data`
y `refetch()` («Reintentar»). Guarda la respuesta en una **caché** con una **clave**.

```tsx
const list = useQuery({
  queryKey: ['products', 'list', params],               // clave: una entrada de caché por combinación de filtros
  queryFn: ({ signal }) => productsApi.list(params, signal),
})
if (list.isPending) return <Skeleton />
if (list.isError) return <Error onRetry={() => list.refetch()} />
return <Table rows={list.data.content} />
```

**Analogía.** Un método con `@Cacheable(key = "#params")`, pero que además te dice si está cargando o falló, y que
**vuelve a pintar** el componente cuando llega la respuesta. Si vuelves a una página ya vista, sale al instante de la caché.

**Por qué no un `useEffect` + `fetch` a mano.** Habría que gestionar a mano carga, error, cancelación (si cambias de
filtro antes de que llegue la respuesta anterior, esa respuesta vieja **no** debe pintarse) y caché. TanStack Query lo
hace por nosotros: cuando la clave cambia, cancela la petición vieja con el `signal`.

**Las claves son jerárquicas**, como rutas: `['products']` agrupa `['products','list',…]`, `['products','detail',7]` y
`['products','categories']`. En el código, todas salen de `productKeys` (`features/products/queries.ts`): un único sitio.

**Dónde se separa la lógica (pensando en React Native).** `api/products.ts` no sabe nada de React (≈ un cliente Feign);
`queries.ts` lo envuelve en hooks; los componentes solo llaman a los hooks y pintan.

## 15. Mutaciones e invalidación de la caché
**Qué es.** Una *mutación* cambia algo en el servidor (crear, guardar, desactivar). `useMutation` da `mutate()` y
`isPending` (para deshabilitar el botón y evitar el doble clic).

```tsx
const save = useMutation({
  mutationFn: (body) => productsApi.create(body),
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['products'] }),   // ≈ @CacheEvict(allEntries = true)
})
save.mutate(body, { onSuccess: () => navigate('/products'), onError: showError })
```

**Invalidar** marca esas entradas como obsoletas: las que se están viendo se vuelven a pedir y las demás, cuando se
vuelvan a usar. Así, al volver al listado tras crear un producto, aparece sin recargar la página.

**Matiz que hemos cuidado.** Al desactivar desde el formulario, **no** invalidamos el detalle (se repintaría el formulario
y perderías lo escrito): escribimos en la caché la respuesta (`setQueryData`) y guardamos la nueva `version` para el
próximo «Guardar». Si no, nuestro propio cambio provocaría un 409 de bloqueo optimista (el `@Version` de JPA).

## 16. Estado en la URL (búsqueda, filtros, página)
**Qué es.** En vez de guardar la búsqueda y la página en `useState`, las guardamos en la URL:
`/products?q=arroz&cat=Granos&status=all&page=2`. La URL es la **fuente de verdad**; el componente la lee y la escribe.

```tsx
const [params, setParams] = useSearchParams()          // ≈ los @RequestParam del GET, pero en el navegador
const query = parseListQuery(params)                    // texto de la URL → objeto tipado (valores raros → por defecto)
setParams(toSearchParams({ ...query, page: 2 }))        // cambia la URL → React Router repinta → nueva petición
```

**Por qué.** Recargar, compartir el enlace o volver con «atrás» reproduce exactamente la misma vista (CA-26). Con
`useState` se perdería todo al recargar.

**Detalles.**
- La `page` de la URL empieza en **1** (para personas) y la de la API en **0**: la conversión vive en un solo sitio (`toApiParams`).
- Solo se escriben los valores que no son por defecto: `/products` a secas = activos, página 1, por nombre.
- **Debounce (espera de 300 ms)** en la búsqueda: un `useEffect` arranca un temporizador en cada tecla y su función de
  limpieza lo cancela si llega otra tecla antes. Solo cuando dejas de escribir se cambia la URL, y con `replace` (no llena
  el historial: «atrás» no recorre letra a letra). Analogía: un `ScheduledFuture` que se cancela y se reprograma.
- «Volver a productos» desde el formulario: el listado pasa su `?…` actual en el `state` del enlace y el formulario vuelve a él.

## 17. Formularios de verdad: validación, errores del servidor y «¿descartar?»
Sobre lo visto en el [tema 9](#9-formularios-react-hook-form--zod), el formulario de producto añade:

- **Cuándo validar.** `useForm({ mode: 'onTouched' })`: valida al **salir** de un campo y, desde ese momento, a cada
  cambio (el error desaparece en cuanto el valor es válido). Al guardar valida todo y pone el foco en el primer error.
- **Valores = texto.** Los `<input>` siempre dan texto («12,5»). El esquema Zod valida ese texto con las **mismas reglas que
  la API** (≈ los `@Size`/`@Pattern`/`@Digits` del DTO) y `toRequest()` lo convierte al cuerpo JSON (número `12.5`,
  vacío → `null`, SKU en mayúsculas). Es nuestro "mapper" DTO ⇄ formulario.
- **Errores del servidor en su campo.** La API manda: si responde 409 `product.sku_conflict`, hacemos
  `setError('sku', { type: 'server', message: detail })` y el error aparece bajo el SKU. Con `validation.failed`, cada
  `errors.<campo>` va a su campo. Decidimos por `code`, nunca por el texto (igual que en el backend).
- **Bloqueo optimista (409 `resource.version_conflict`).** El `PUT` lleva la `version` que editaste; si otro guardó antes,
  avisamos y ofrecemos «Recargar producto». Nunca se pisa un cambio en silencio.
- **«¿Descartar los cambios?»** `formState.isDirty` dice si hay cambios sin guardar. `useBlocker` (React Router)
  intercepta **cualquier** navegación dentro de la app (Cancelar, el menú, el botón atrás) y nos deja preguntar con un
  `<dialog>`: `blocker.proceed()` sale, `blocker.reset()` se queda. Analogía: un `HandlerInterceptor.preHandle` que puede
  devolver `false`. Para cerrar o recargar la pestaña se usa el evento nativo `beforeunload`.

## 18. Contexto: los avisos (toasts)
**Qué es.** `createContext` + `useContext` comparten un valor con **todos** los componentes de debajo de un *Provider*,
sin pasarlo por props nivel a nivel.

```tsx
<ToastProvider>          {/* en AppLayout: envuelve todas las páginas del panel */}
  <Outlet />
</ToastProvider>

const toast = useToast()                       // en cualquier página: "inyectar el bean"
toast({ text: t('products.saved') })
toast({ text: t('products.deactivated', { name }), action: { label: t('common.undo'), run: reactivar } })
```

**Analogía.** Un bean singleton del `ApplicationContext`: quien lo necesita lo pide y recibe siempre el mismo. Como el
proveedor vive en el layout (no en la página), el aviso «Cambios guardados.» lanzado desde el formulario sigue visible
después de volver al listado.

**Cuándo NO usar contexto.** Para datos de la API (eso es TanStack Query) ni para estado que solo usa un componente
(`useState`). El contexto es para cosas transversales: sesión, idioma, avisos.

## 19. Componentes recursivos: el árbol de categorías
**Qué es.** Un componente que, para pintar a sus hijos, **se usa a sí mismo**. Es lo mismo que un método recursivo en Java
que recorre un árbol.

Ejemplo mínimo (fuera del proyecto):
```tsx
type Node = { name: string; children: Node[] }
function Tree({ node }: { node: Node }) {
  return (
    <li>
      {node.name}
      {node.children.length > 0 && (
        <ul>{node.children.map((c) => <Tree key={c.name} node={c} />)}</ul>   {/* ← se llama a sí mismo */}
      )}
    </li>
  )
}
```
Equivalente Java: `void print(Node n) { System.out.println(n.name); n.children.forEach(this::print); }`.
**¿Cuándo para?** Cuando un nodo no tiene hijos: no se pinta la `<ul>` y no hay más llamadas (como el caso base).

**Por qué aquí.** La API devuelve las categorías como **lista plana** (cada una con su `parentId`), igual que una tabla
SQL con clave foreign a sí misma. En `features/categories/tree.ts`, `indexCategories` construye una vez un índice
«hijas de X» (un `Map<parentId, List<Category>>`, como harías en un Service) y `CategoryNode.tsx` lo recorre
recursivamente. Las props se pasan tal cual al hijo con `{...props}` cambiando solo `category`.

**Detalles que importan.**
- La `key` de cada hijo es su `id`: React la usa para saber qué fila es cuál al repintar (como el `equals` de una entidad).
- Encabezados `h2` (raíz) y `h3` (resto) dentro de listas `<ul>` anidadas: el lector de pantalla anuncia «lista, nivel 2»
  sin necesidad de `role="tree"` (que obligaría a navegar con flechas; decisión de Lienzo).

**En el código.** `features/categories/CategoryNode.tsx`, `tree.ts` (lógica pura con tests en `tree.test.ts`).

## 20. Selects dependientes: un campo decide los demás
**Qué es.** Formularios donde el valor de un campo cambia qué otros campos hay o qué opciones ofrecen. En Cuartico:
- **Producto**: la *categoría* decide el *tipo*; el tipo decide si se ven «Modelo» y «Garantía» y si la unidad queda fija.
- **Listado**: el filtro *Tipo* limita las opciones de *Categoría*; si la elegida no es del tipo nuevo, se quita.
- **Diálogo de categoría**: el *padre* decide si se pide el tipo (raíz) o se muestra heredado (hija).

**Cómo se hace en React.** No hay "listeners" que enseñen u oculten cosas a mano (como en jQuery). Se **lee** el valor y
se **deriva** lo demás en cada pintada:
```tsx
const categoryId = useWatch({ control, name: 'categoryId' })   // se repinta cuando cambia
const type = typeOf(categoryId)                                 // valor DERIVADO: no es estado
{type === 'APPLIANCE' && <ModelAndWarrantyFields />}            // se ve o no según el tipo
<select disabled={isUnitLocked(type)} …>
```
Regla de oro: **no guardes en estado lo que puedes calcular** (como no guardarías en la BD una columna que es la suma de
otras). Solo es estado lo que el usuario hace (el valor de la categoría) o lo que pasó (el aviso «este tipo no usa
modelo…», que guardamos como *qué ocurrió*, no como texto, para que cambie con el idioma).

**Truco del "valor anterior".** En `onCategoryChange` (`ProductFormPage.tsx`), la variable `type` aún es la de la
pintada anterior: la función se creó antes del cambio. Así comparamos «antes» y «después» sin guardar nada extra.

**Los datos ocultos no se pierden pero tampoco se envían.** Si cambias un electrodoméstico a alimento, el modelo sigue en
el formulario (si vuelves, reaparece), pero `toRequest(values, type)` lo manda como `null`: el servidor nunca borra
atributos por su cuenta (ADR-003), así que lo hace el frontend.

## 21. Validación que depende del contexto (esquemas "fábrica")
**Problema.** Algunas reglas no se pueden decidir mirando un campo solo: «la garantía es obligatoria de 0 a 120 *si* el
tipo es electrodoméstico», «el nombre no puede repetirse *entre las hermanas del padre elegido*».

**Solución.** En vez de un esquema fijo, una **función que construye el esquema** con lo que necesita saber:
```ts
export function buildCategorySchema(ctx: { index, lang, editing }) {
  return z.object({ name: z.string().trim().min(1, …), … })
    .superRefine((values, issues) => {               // validación "a nivel de clase"
      if (findNameConflict(siblingsOf(ctx.index, parentId), values.name))
        issues.addIssue({ code: 'custom', path: ['name'], message: msg('api.category.name_conflict', …) })
    })
}
```
**Analogía.** Un `ConstraintValidator` a nivel de clase en Bean Validation (`@ScriptAssert`, o uno propio) al que le
inyectas un repositorio. `useMemo` evita reconstruirlo en cada pintada: solo cuando cambia el contexto.

**Por qué comprobar el duplicado en el navegador.** El árbol ya está cargado: el error sale al salir del campo, sin esperar
al servidor. Pero **la garantía sigue siendo la BD** (restricción única → 409): si dos personas crean «Granos» a la vez,
el 409 se pinta en el mismo campo con el mismo texto.

**Aviso no bloqueante.** «Lacteos» y «Lácteos» no chocan en la BD (`LOWER` no quita tildes). Lo detectamos con
`normalize('NFD')` (separa «á» en «a» + tilde) y quitando las marcas, y mostramos un aviso ámbar que **no** impide guardar.

## 22. Diálogos que se montan al abrirse
**Dos maneras de tener un diálogo.**
1. Siempre montado y con una prop `open` (`ConfirmDialog`): sirve para diálogos sin formulario.
2. **Montado solo mientras está abierto** (`CategoryDialog`, `ActionsSheet`): `{form && <CategoryDialog … />}`.
   Al montarse llama a `showModal()`; al cerrarse, el evento `close` avisa al padre, que pone el estado a `null` y
   React lo desmonta. Ventaja: **cada apertura empieza limpia** (el formulario se crea de nuevo con sus valores iniciales),
   sin tener que "resetear" nada. Analogía: un bean con *scope prototype* frente a uno *singleton*.

**Encadenar diálogos (móvil).** En la hoja «⋯» se elige «Renombrar»: guardamos la acción en un `useRef`, cerramos la
hoja y, en su evento `close`, lanzamos la acción. Así el diálogo nuevo no se abre encima del anterior y, al terminar, el
navegador devuelve el foco al botón «⋯».

**Una regla del linter que aparece aquí.** `react-hooks/refs` prohíbe leer `ref.current` en lo que se prepara durante
el render (p. ej. dentro de `handleSubmit(onSubmit)`). Por eso, tras guardar, ponemos `saved = true` y un **efecto**
cierra el diálogo: los refs se tocan en efectos y en manejadores de eventos, nunca al pintar.

## 23. Permisos en la interfaz: «No tienes acceso»
`RequireRole` (en `auth/guards.tsx`) es el `@PreAuthorize` de la interfaz. Con la prop `fallback` muestra algo en lugar
de la página:
```tsx
<RequireRole roles={['ADMIN']} fallback={<ForbiddenPage />}>
  <CategoriesPage />
</RequireRole>
```
Como `CategoriesPage` se carga con `lazy()`, un OPERATOR **ni siquiera descarga su código**. Pero recuerda: esto solo
**esconde**; la seguridad real es el 403 del backend. El menú también depende del rol (`layout/navItems.ts`): el ADMIN ve
«Categorías» en la barra lateral y la pestaña «Cuenta» del móvil pasa a «Más» con una sección «Gestión».

## 24. Listas dinámicas dentro de un formulario (`useFieldArray`)
**El problema.** Hasta ahora cada formulario tenía campos fijos (nombre, categoría, precio…). Con HU-16, el alta de una
camiseta tiene **N filas** (una por talla × color), cada una con su SKU y su stock mínimo, y el usuario añade y quita filas.

**La analogía.** En Java, un DTO con una lista anidada y validación en cascada:
```java
record CreateProductRequest(String name, @Valid List<VariantRequest> variants) {}
```
En React Hook Form, la lista es un campo más (`variants`) y `useFieldArray` da las operaciones para manejarla:
```tsx
const { fields, replace, remove } = useFieldArray({ control, name: 'variants' })
// cada fila se conecta con una "ruta" con índice, como en Bean Validation: variants[2].sku
<input {...register(`variants.${i}.sku`)} />
```
- `fields` trae un `id` estable por fila: es la `key` que React necesita para no confundir filas al quitar una.
- `replace(lista)` sustituye todas (lo usamos al generar: unimos, quitamos duplicados y ordenamos como la API).
- `remove(i)` quita una.

**Errores por fila.** El esquema Zod añade los errores con la ruta completa (`['variants', 2, 'sku']`) y aparecen en
`errors.variants[2].sku`. Los del servidor llegan como `errors["variants[2].sku"]`; `rowErrorsFrom` (en `variants.ts`)
los traduce a la ruta de React Hook Form y `setError` los pinta junto al campo. Un error de la lista entera («añade al
menos una variante») vive en `errors.variants.root`: lo lee `listError` (`components/fieldMessage.tsx`).

**Dónde.** `ProductFormPage.tsx` (alta), `AddVariantsPanel.tsx` («Añadir variantes»), `productSchema.ts` (`checkDraftRows`).

## 25. Dos ritmos de guardado en la misma pantalla
En la edición de un producto con variantes conviven:
- El **formulario del producto** (nombre, precio…): se guarda con «Guardar producto» y lleva su `version`.
- La **tarjeta «Tallas y colores»**: cada cambio de una variante se guarda **al momento**, con la `version` de la variante.

Por eso la tarjeta está **fuera** del `<form>` del producto (como la tarjeta de Estado), y la fila en edición es su
propio `<form>` pequeño: Intro guarda la variante, no el producto. (HTML no permite un `<form>` dentro de otro.)

**La versión que no hay que tocar.** Cada operación de variante devuelve el producto completo. Si copiáramos su `version`
en el formulario, un cambio que otra persona hizo en el producto mientras tanto se pisaría sin aviso (perderíamos el 409).
`mergeVariantData` copia solo lo de las variantes (lista, contador, stock) y **conserva la versión del formulario**:
es el equivalente a actualizar solo una colección hija sin tocar el `@Version` de la entidad padre.

**Actualización funcional del estado.** Para guardar ese resultado usamos `setCurrent(c => mergeVariantData(c, fromApi))`
en lugar de `setCurrent(mergeVariantData(current, fromApi))`. La forma con función recibe **el estado más reciente**:
importa cuando la respuesta llega tarde (p. ej. el «Deshacer» de un aviso pulsado segundos después). Analogía: un
`AtomicReference.updateAndGet(...)` frente a un `set(...)` con un valor que leíste antes.

**Las conversiones sí cambian la versión** (simple ↔ con variantes cambian qué campos acepta el `PUT`). Por eso, si el
formulario tiene cambios sin guardar, la interfaz pide guardarlos antes (`isDirty`), y después de convertir el
formulario se recarga entero (`reset`).

## 26. Componentes de presentación y componentes con estado propio
Dos piezas nuevas se reutilizan en el alta y en «Añadir variantes», que son **formularios distintos**:
- **`DraftVariantList`** (presentación): pinta las filas, pero no sabe de qué formulario son. Recibe funciones:
  `registerField(i, 'sku')` para conectar cada input y `errorOf(i, 'sku')` para leer su error. Analogía: una interfaz
  (`RowBinder`) que cada formulario implementa; la vista depende de la interfaz, no de la implementación.
- **`VariantGenerator`** (estado propio): las tallas y colores elegidos, el prefijo y el mínimo viven **dentro** del
  componente (`useState`), porque no se envían a la API. Hacia fuera solo sale el resultado, con `onApply(filas)`, como
  un evento de dominio. Quien lo usa no ve sus detalles internos.

Regla práctica: el estado vive en el componente más bajo que lo necesita. Si dos componentes lo necesitan, sube al padre
común.

**Valores derivados, no estado.** El resumen «6 combinaciones nuevas. 2 ya existen y se omiten.» y el aviso de tildes
(«Marron» se parece a «Marrón») **se calculan** en cada pintada a partir de las tallas, los colores y las variantes que ya
hay. No se guardan: así nunca se desincronizan (tema 20).

## 27. Mover el foco después de pintar
Con teclado o lector de pantalla, **dónde queda el foco** importa: si quitas una fila con su botón «×», ese botón
desaparece y el foco se iría al principio de la página. Queremos llevarlo al «×» de la fila siguiente; tras generar
filas, al SKU de la primera nueva; tras guardar una variante, a su botón «Editar».

El problema: en el momento del clic el elemento de destino **todavía no existe** (o acaba de desaparecer). Hay que
esperar a que React pinte. `components/useFocusAfterRender.ts` lo resuelve:
```ts
const focusAfter = useFocusAfterRender()
onRemove(i)                                         // cambia el estado → habrá una pintada
focusAfter(() => document.getElementById('…'))      // "cuando termines de pintar, enfoca esto"
```
Por dentro guarda la búsqueda en un **ref** (no en estado: guardarla no necesita repintar) y un efecto sin dependencias,
que corre tras cada pintada, la aplica una vez.

**Por qué no con estado.** La primera versión hacía `setPending(…)` y un efecto que enfocaba y hacía `setPending(null)`.
El linter (reglas del React Compiler) lo rechaza: *poner estado dentro de un efecto* provoca una pintada extra en cadena.
Los refs son la herramienta para "datos que no se pintan".

## 28. «Deshacer» en vez de «¿Seguro?»
Desactivar una variante no pide confirmación (decisión D-3): muestra un aviso «Variante «XL · Azul marino» desactivada.»
con el botón **Deshacer**, que vuelve a activarla. Es mejor experiencia cuando la acción es **reversible y de alcance
pequeño**: no interrumpe al que sabe lo que hace y arregla el despiste con un clic. El producto completo sí sigue
pidiendo confirmación, porque afecta a todo.

En código, el aviso (`toast`, tema 18) acepta una acción: `toast({ text, action: { label: t('common.undo'), run } })`.
`run` llama a la misma mutación al revés. Ver `VariantsCard.tsx`.

### Qué aprendiste hoy (HU-16)
1. Un formulario puede tener **listas de filas** (`useFieldArray`), con errores por fila igual que `@Valid List<…>`.
2. En una pantalla pueden convivir **dos ritmos de guardado**; cada uno con su `<form>` y su `version`.
3. Tras una operación parcial, **no copies la versión** de la respuesta si protege otros datos (`mergeVariantData`), y
   usa la **actualización funcional** del estado cuando la respuesta puede llegar tarde.
4. Un componente de presentación recibe **funciones** para no depender de un formulario concreto.
5. El foco se mueve **después** de pintar, con un ref y un efecto (nunca estado dentro de un efecto).

---

## 29. Tailwind CSS, cascade layers y shadcn/ui
Este tema va de **estilos**: cómo decide el navegador qué aspecto tiene cada cosa. Empieza desde cero.

### 29.1 Lo mínimo de CSS
Un archivo CSS es una lista de **reglas**: "a estos elementos, estas propiedades".
```css
.c-btn { background: teal; }      /* selector .c-btn → todo elemento con class="c-btn" */
button { background: gray; }      /* selector button → todos los <button> */
```
Si dos reglas tocan la misma propiedad del mismo elemento, hay un **conflicto** y el navegador elige una con la
*cascada*: primero gana la regla más **específica** (una clase gana a una etiqueta, un id gana a una clase) y, si empatan,
la que aparece **más tarde**. **Analogía:** como la resolución de propiedades en Spring Boot: hay un orden de prioridad
(línea de comandos > variables de entorno > `application-dev.yml` > `application.yml`) y gana el más prioritario.

El problema de un CSS grande (nuestro `global.css`, ~420 líneas) es que esas prioridades se vuelven imprevisibles: cambias
una regla y se rompe otra pantalla.

### 29.2 Tailwind: clases pequeñas en vez de reglas propias
Tailwind da **una clase por propiedad**, y se escriben directamente en el JSX:
```tsx
// Antes: una clase con nombre propio y su regla en global.css
<div className="c-modal__body">…</div>            /* .c-modal__body { padding: …; display: grid; gap: … } */
// Con Tailwind: lo mismo, leído en el propio componente
<div className="grid gap-(--space-3) p-(--space-6)">…</div>
```
- `grid` → `display: grid`; `p-(--space-6)` → `padding: var(--space-6)` (los paréntesis dicen "usa esta variable CSS";
  así seguimos usando **solo** los tokens de Lienzo, nunca colores ni tamaños a mano).
- Prefijos = condiciones: `md:` "desde 768 px", `hover:` "al pasar el ratón (solo en dispositivos con ratón)",
  `disabled:` "si está deshabilitado", `enabled:hover:` "al pasar el ratón y no está deshabilitado".
- **¿Y la CSP?** Tailwind **no** inyecta nada en el navegador: en `npm run build` lee nuestros `.tsx`, encuentra las clases
  usadas y genera **un único `.css` estático** con solo esas. Es un archivo propio (`'self'`), así que la CSP no se queja.
  **Analogía:** como un procesador de anotaciones en compilación (MapStruct): el trabajo se hace en el build, no en ejecución.

### 29.3 Cascade layers (`@layer`): poner orden en la prioridad
Una *capa* es un cajón con nombre para reglas CSS. Se declara el orden de los cajones una vez y, entre capas,
**gana siempre la capa declarada más tarde**, sin importar la especificidad:
```css
@layer legacy, utilities;           /* utilities manda sobre legacy */
@layer legacy    { .c-btn.c-btn--primary { background: teal; } }  /* muy específica… */
@layer utilities { .bg-red { background: red; } }                 /* …pero pierde: su capa va después */
```
Así convive lo viejo con lo nuevo durante la migración (`cuartico-web/src/styles/index.css`):
```css
@layer theme, base, legacy, components, utilities;
@import "tailwindcss/theme.css" layer(theme);       /* variables de Tailwind */
@import "./tokens.css" layer(legacy);               /* nuestros tokens: mandan sobre los de Tailwind con el mismo nombre */
@import "./global.css" layer(legacy);               /* el CSS de siempre, tal cual */
@import "tailwindcss/utilities.css" layer(utilities); /* clases de Tailwind: mandan sobre todo lo anterior */
```
- Un componente migrado (con clases de Tailwind) nunca hereda por accidente un estilo viejo: `utilities` gana.
- Las pantallas sin migrar se ven **igual**: comparamos capturas de develop y de la rama (login, inicio, productos,
  nuevo producto y categorías; claro y oscuro; 1280 y 360 px) y los píxeles son idénticos.
- **No cargamos Preflight**, el *reset* de Tailwind (quita márgenes, tipografías y bordes por defecto del navegador):
  cambiaría el aspecto de las pantallas viejas. Se activará en la fase 6, cuando no quede CSS antiguo.
- Cuidado con los nombres: Tailwind genera una clase si encuentra la palabra en el código. Si una clase antigua se llamara
  igual que una utilidad (`hidden`, `grid`, `table`…), la de Tailwind la pisaría. Hoy solo coincide `sr-only`, y hace lo mismo.

### 29.4 shadcn/ui y Base UI: componentes que son nuestros
- **Base UI** (`@base-ui/react`) da el **comportamiento accesible** sin aspecto: un `Dialog` que atrapa el foco, cierra con
  Escape, pone `role="dialog"` y `aria-labelledby`, bloquea el scroll de la página y devuelve el foco al cerrar.
- **shadcn/ui** no es una dependencia: es una **plantilla que se copia al repo** (`src/components/ui/`), Base UI + clases
  de Tailwind. Una vez copiada, el código es nuestro: lo leemos, lo cambiamos (quitamos el «Close» en inglés, usamos los tokens).
  **Analogía:** como generar un proyecto con Spring Initializr: el código generado es tuyo; no "se actualiza solo".
- `cva` (class-variance-authority) define **variantes** de un componente (`variant="secondary"`, `size="sm"`) como un mapa
  de clases, y `cn()` las combina resolviendo conflictos (`px-2` + `px-4` → `px-4`).
```tsx
<Button variant="secondary" onClick={onCancel}>{t('common.cancel')}</Button>   // components/ui/button.tsx
```

### 29.5 La CSP y los `<style>` (por qué hay un test "guardarraíl")
Nuestra CSP dice `style-src 'self'`: solo valen hojas de estilo servidas como archivo. Un elemento `<style>` creado por
JavaScript se **bloquea** (y aparece una violación en la consola). Algunos componentes de Base UI crean uno para ocultar
barras de scroll; `<CSPProvider disableStyleElements>` (en `app/AppProviders.tsx`, que usan la app y los tests) se lo prohíbe. Para que nadie lo rompa sin darse
cuenta, `src/test/setup.ts` hace fallar **cualquier** test tras el que quede un `<style>` en el DOM, y
`components/ConfirmDialog.test.tsx` comprueba que el guardarraíl de verdad detecta uno (un "control": sin `CSPProvider`, el
`ScrollArea` de Base UI sí lo crea). **Analogía:** un test de ArchUnit que falla si alguien rompe una regla de arquitectura.

Ojo: `style={{ top: 10 }}` en React **sí** está permitido: React lo aplica con JavaScript (`el.style.top = …`, CSSOM), que
la CSP no bloquea. Lo bloqueado son los **elementos** `<style>` y los atributos `style="…"` escritos en el HTML.

### Qué aprendiste hoy (TT-19, fase 0)
1. El navegador resuelve conflictos de CSS con la **cascada**; las **capas** (`@layer`) fijan un orden explícito.
2. **Tailwind** son clases de una sola propiedad, generadas en el **build** a un `.css` estático (compatible con la CSP).
3. **Base UI** aporta el comportamiento accesible y **shadcn/ui** el código copiado en `src/components/ui/`, que es nuestro.
4. Un `<style>` inyectado rompe la CSP; `CSPProvider` lo evita y un **test guardarraíl** lo vigila.

**Mini-ejercicio (opcional):** en `components/ui/button.tsx` cambia `px-(--space-4)` por `px-(--space-8)`, arranca
`npm run dev` y abre un diálogo de confirmación (desactivar una categoría): los botones se ensanchan, los del resto de la
app no (siguen con `.c-btn`). Deshaz el cambio.

---

## 30. Tokens de diseño, tema claro/oscuro y el botón sol/luna (TT-19, fase 1)

### 30.1 Variables CSS: la "configuración externa" de los estilos
Una variable CSS (`--primary: #0f766e`) es un valor con nombre que cualquier regla lee con `var(--primary)`. Se define en
`:root` (el `<html>`) y la heredan todos los elementos. **Analogía:** `application.yml` + `@Value("${…}")`: el código no
lleva el valor, lleva la clave; si cambias el valor, cambia en toda la app sin tocar código.

```css
:root { --primary: #0f766e; }                 /* el valor */
.boton { background: var(--primary); }        /* el uso */
```

`src/styles/tokens.css` (copia de `docs/design/tokens.css` de Lienzo) define todos los colores, radios, sombras y tamaños.
Los nombres son los de shadcn/ui (`--background`, `--primary`, `--muted-foreground`…), así un componente copiado de shadcn
funciona con nuestra paleta sin tocarlo.

### 30.2 `@theme`: de variable a clase de Tailwind
Tailwind solo sabe qué es `bg-primary` si se lo decimos. El bloque `@theme inline { --color-primary: var(--primary); }`
de `tokens.css` crea las utilidades `bg-primary`, `text-primary`, `border-primary`… que apuntan a nuestra variable. Igual
con `--spacing-control` → `h-control`, `size-control` (44 px en móvil, 40 px en escritorio: la variable cambia con una media
query y la clase la sigue). **Analogía:** un `@ConfigurationProperties` que convierte claves de configuración en un bean
tipado.

### 30.3 Dos temas con los mismos nombres
El tema oscuro **no** son clases distintas: son los mismos nombres de variable con otros valores.
```css
:root { --background: #faf8f5; }                       /* claro */
:root[data-theme="dark"] { --background: #171412; }    /* oscuro elegido */
@media (prefers-color-scheme: dark) {                  /* oscuro del dispositivo, si no se eligió otra cosa */
  :root:not([data-theme="light"]) { --background: #171412; }
}
```
Por eso `bg-background` funciona en ambos temas sin `dark:` en cada componente. **Analogía:** perfiles de Spring
(`application-dev.yml` / `application-prod.yml`): mismas claves, otros valores según el perfil activo.

Las pantallas aún no migradas (con `global.css`) usan nombres de v0.1 (`--color-surface`…). `tokens.css` §6 los define
como **alias** de los nuevos (`--color-surface: var(--card)`): por eso toda la app tomó ya la paleta nueva y el modo oscuro
sin reescribir su CSS. Los alias se borran en la fase 6.

Por qué `tokens.css` va **sin capa** en `index.css`: contiene `@custom-variant dark` (lo que define el prefijo `dark:`), y
Tailwind no lo acepta dentro de `@layer`. Como solo declara variables (no reglas de estilo), no compite con nada.

### 30.4 Un "servicio" sin React con un hook encima
`src/theme/theme.ts` es como `auth/session.ts`: estado (la elección), métodos (`setTheme`, `toggleTheme`) y suscriptores,
**sin React**. `useTheme()` lo conecta con `useSyncExternalStore`, que vuelve a pintar el componente cuando el servicio
avisa. **Analogía:** un `@Service` con un `ApplicationEventPublisher`, y el hook es el `@EventListener` del componente.

```ts
const theme = useSyncExternalStore(subscribeTheme, getTheme) // (cómo suscribirse, cómo leer el valor actual)
```

Reglas que implementa (design system §7.12): sin elección sigue al dispositivo (también si cambia en vivo); al pulsar se
guarda en `localStorage` (`cuartico.theme`) y ya no sigue al dispositivo; si `localStorage` falla (navegación privada) se
guarda en memoria: por eso cada acceso va en `try/catch`. Si otra pestaña elige tema, el evento `storage` avisa y esta lo sigue.

### 30.5 Sin destello y sin romper la CSP: `public/theme-init.js`
React arranca **después** de pintar la primera vez. Si quien eligió "oscuro" tiene el móvil en claro, vería un destello
claro en cada carga. La solución es un script minúsculo en `<head>`, sin `defer`, que pone `data-theme` **antes** de pintar.
Tiene que ser un **archivo** (`<script src="/theme-init.js">`): un `<script>` en línea lo prohíbe la CSP `script-src 'self'`.
Todo lo de `public/` se copia tal cual al build.

### 30.6 Accesibilidad del botón
- El nombre accesible es la **acción** («Cambiar a modo oscuro»), y el icono dice lo mismo (luna = vas a oscuro). Por eso no
  lleva `aria-pressed`: un botón conmutador no debería cambiar de nombre.
- Tras pulsar, un `<span role="status" class="sr-only">` dice «Modo oscuro activado»: los lectores de pantalla anuncian los
  cambios de una región `status` sin mover el foco.
- El tooltip (solo ≥ 768 px) se carga con `lazy()`: trae Floating UI (~14 KB gzip) y en el móvil no se usa. En la fase 2
  dejó de envolver al botón (ver tema 31.2).

### Qué aprendiste hoy (TT-19, fase 1)
1. Las **variables CSS** son la configuración de los estilos; `@theme` las convierte en clases de Tailwind.
2. Un tema = **mismos nombres, otros valores** (como los perfiles de Spring); los alias mantienen vivo el CSS antiguo.
3. Lógica de estado **fuera de React** + hook con `useSyncExternalStore`: el patrón de la sesión, otra vez.
4. Lo que debe pasar antes de pintar va en un **archivo** en `<head>`, nunca en línea (CSP).
5. `localStorage` puede fallar: siempre `try/catch` y un plan B en memoria.

**Mini-ejercicio (opcional):** con `npm run dev`, abre las herramientas del navegador → pestaña «Application» →
Local Storage, pulsa el botón sol/luna y mira aparecer `cuartico.theme`. Borra la clave y recarga: vuelve a seguir al
modo del sistema. Después, en «Rendering», emula `prefers-color-scheme: dark` sin recargar y mira cambiar la app.

---

## 31. El esqueleto del panel: layout responsive, identidad de elementos y hojas (TT-19, fase 2)

### 31.1 Un layout, tres tamaños, cero JavaScript
El "marco" del panel (`layout/AppLayout.tsx`) es una **rejilla CSS** de dos columnas: `[barra lateral | contenido]`.
Con Tailwind, el prefijo de una clase dice **desde qué ancho** se aplica (se piensa primero en el móvil):
```tsx
<aside className="hidden md:flex">          {/* oculta en móvil; desde 768 px (md) se ve */}
<header className="md:hidden">              {/* barra superior: solo en móvil */}
<span className="sr-only lg:not-sr-only">   {/* texto del enlace: oculto a la vista hasta 1024 px (lg) */}
```
**Analogía.** Como los perfiles de Spring: el mismo código con otra configuración según el entorno (aquí, el ancho).
**Por qué CSS y no un `if` en JavaScript**: el CSS se aplica antes de pintar; un `if (anchoPantalla > 768)` en React
haría que la página "salte" al cargar. Solo usamos JavaScript (`useMediaQuery`) para decidir si **hacen falta tooltips**.
**Ojo con `hidden`**: un texto con `display: none` desaparece también para el lector de pantalla. Por eso, en la barra
contraída el nombre del enlace va con `sr-only` (invisible, pero se lee), no con `hidden`.

### 31.2 La identidad de un elemento: por qué el botón perdía el foco
React compara el árbol nuevo con el anterior **por posición y tipo**. Si antes había `<Button>` y ahora
`<Tooltip><Button/></Tooltip>`, para React es otro elemento: **destruye** el botón y crea uno nuevo. El navegador no
puede dejar el foco en un elemento que ya no existe, así que quien navegaba con el teclado lo perdía (hallazgo de Lupa).
```tsx
// Antes: dos árboles distintos según el ancho → el botón se recreaba
{desktop ? <Tooltip><Button/></Tooltip> : <Button/>}
// Ahora: el botón es SIEMPRE el mismo; el tooltip es un hermano que se coloca junto a él
<Button {...triggerProps} />
{tooltip}
```
**Analogía Java.** Es la diferencia entre modificar un objeto y sustituirlo por otro con `new`: quien guardaba una
referencia al viejo (aquí, el foco) se queda apuntando a nada.
**En el código.** `components/useLabelTooltip.tsx`: un hook (un "servicio") que devuelve `triggerProps` (ref y
manejadores de ratón, foco y Escape) y el `tooltip` ya listo. Lo usan el botón sol/luna, los iconos de la barra contraída
y «Cerrar sesión». El test `ThemeToggle.test.tsx` comprueba que es **el mismo nodo** (`toBe(button)`) y que sigue enfocado.

### 31.3 Refs: un "puntero" al elemento del DOM
`useRef()` crea una caja que guarda algo entre pintadas **sin volver a pintar** al cambiar. Pasada como `ref={...}` a un
elemento, React mete ahí el elemento real del DOM. El tooltip la usa como `anchor` para saber dónde colocarse.
**Analogía.** Un campo de instancia que no forma parte del estado observable (no dispara la vista al cambiar).

### 31.4 Componente controlado: la hoja «Cuenta»
`AccountSheet` no decide si está abierta: recibe `open` y avisa con `onOpenChange(false)` cuando el usuario la cierra
(botón, Escape, tocar el fondo o deslizar hacia abajo). El estado vive arriba, en `AppLayout`.
**Analogía.** Un componente sin estado que recibe un DTO: el que manda es el controller.
Es un `Drawer` de **Base UI**: nos da gratis el foco atrapado, Escape, el gesto de arrastre y **devolver el foco** al botón
que la abrió. Al ser modal, todo lo de detrás queda oculto a los lectores de pantalla (`aria-hidden`) mientras está abierta:
por eso el test cierra la hoja antes de buscar el saludo traducido.

### 31.5 Carga diferida de un componente (no solo de páginas)
La hoja va en su propio trozo de JavaScript (`lazy(() => import('./AccountSheet'))`): no hace falta para pintar el panel.
Se **precarga** en un `useEffect` (después de pintar) y se monta la primera vez que se abre. Resultado: la entrada pesa
~131 KB gzip en vez de ~136 KB, y al pulsar «Más» la hoja ya está descargada.

### 31.6 El skip-link y `#main`
El primer elemento enfocable es «Saltar al contenido» (`<a href="#main">`): con Tab + Intro, quien usa teclado se salta toda
la navegación (WCAG 2.4.1). `<main id="main" tabIndex={-1}>`: el `-1` lo hace enfocable **por código** (el skip-link, el
foco tras borrar algo) sin meterlo en el orden del Tab.

### Qué aprendiste hoy (TT-19, fase 2)
1. **Responsive con clases**: `md:` y `lg:` aplican desde 768 y 1024 px; lo que se ve en cada ancho lo decide el CSS.
2. React reutiliza un elemento solo si **está en la misma posición con el mismo tipo**; si envuelves algo de forma
   condicional, lo destruyes y pierde el foco.
3. `useRef` guarda una referencia al elemento del DOM sin provocar repintados.
4. Componente **controlado**: el estado arriba, el hijo recibe `open` y avisa con un callback.
5. `lazy()` + precarga en un efecto: menos JavaScript en la primera carga sin esperar al abrir.

**Mini-ejercicio (opcional):** con `npm run dev`, abre las herramientas del navegador y estrecha la ventana poco a poco:
mira cuándo aparece la barra superior (< 768 px) y cuándo la barra lateral muestra los textos (≥ 1024 px). Después, a unos
900 px, navega con Tab por la barra lateral: cada icono enseña su nombre en un tooltip. Por último, recarga, pulsa Tab una
vez y fíjate en «Saltar al contenido».

---

## 32. Pantallas de acceso: composición, enlaces con aspecto de botón y pseudo-elementos (TT-19, fase 3)

### 32.1 Componer en vez de heredar: `EmptyState`
Las páginas 403 y 404 tienen la misma forma (§7.14): tarjeta centrada, icono, título, frase y una acción. En vez de copiar
el marcado dos veces, `components/EmptyState.tsx` **combina** primitivas que ya teníamos (`Card`) y recibe lo que cambia:
```tsx
<EmptyState as="h1" icon={Lock} title={t('forbidden.title')} action={<Link …/>}>
  <p>{t('forbidden.body')}</p>
</EmptyState>
```
**Analogía Java.** Composición sobre herencia: no hay un `abstract class ErrorPage` con métodos que sobreescribir; hay
un objeto que recibe sus partes por el constructor (aquí, por props). `icon={Lock}` pasa **el componente**, no un icono
ya pintado: como pasar una `Class<?>` o un `Supplier` para que el otro lo instancie a su manera (tamaño y color).
`children` es el "cuerpo" que va entre las etiquetas, como el contenido de un fragmento de Thymeleaf.
`as="h1"`: el mismo componente sirve como página entera (su título es el `h1`) o dentro de otra página (`h2`).

### 32.2 Un enlace con aspecto de botón
«Ir a productos» **navega**, así que es un enlace (`<Link>` de React Router → `<a>`), no un `<button>`: el lector de
pantalla lo anuncia como enlace, se puede abrir en otra pestaña y funciona con el botón "atrás". Para que **parezca** un
botón, `buttonVariants({ variant: 'outline' })` devuelve solo las clases de Tailwind del botón:
```tsx
<Link className={buttonVariants({ variant: 'outline' })} to="/products">…</Link>
```
Regla práctica: **¿cambia la URL? enlace. ¿Hace algo en la página? botón.** El aspecto es otra decisión distinta.

### 32.3 Pseudo-elementos: adornos sin nodos
La franja teal → ámbar de la tarjeta del login es un `::before`, un "hijo" que crea el CSS y que no existe en el DOM:
```tsx
"before:absolute before:inset-x-0 before:top-0 before:h-1 before:content-['']
 before:bg-linear-to-r before:from-primary before:to-sidebar-primary"
```
Por qué: es pura decoración; no debe leerla un lector de pantalla ni ensuciar los tests. `content-['']` es obligatorio:
sin contenido, el navegador no dibuja el pseudo-elemento. Y la CSP no se queja: son clases en el `.css` del build.

### 32.4 Cuando cambia el rol, se ajusta el test, no el criterio
El idioma del login pasó de dos botones a un desplegable (propuesta B). El criterio CA-22 no cambia ("cambiar el idioma
traduce todo y se recuerda"); lo que cambia es **cómo** lo encuentra el test:
```ts
await user.selectOptions(screen.getByRole('combobox', { name: 'Idioma' }), 'English')
```
Testing Library busca por **rol y nombre accesible**, como lo haría una persona con lector de pantalla. Por eso, al
rediseñar, los tests fallan solo donde la experiencia de verdad cambia.

### 32.5 Borrar CSS con red de seguridad
Antes de borrar una clase de `global.css`, `grep` en `src/` para ver que ninguna pantalla sin migrar la usa (en la fase 2
se rompió `.alerts` por saltarse este paso). Cuidado con las clases **construidas**: `components/Alert.tsx` usa
`` `c-alert--${variant}` `` y un `grep` de `c-alert--info` no lo encuentra; por eso `.c-alert--*` sigue vivo.

### Qué aprendiste hoy (TT-19, fase 3)
1. **Composición**: un componente que recibe sus partes (icono, título, acción, `children`) en vez de heredar de otro.
2. Un **enlace** navega, un **botón** actúa; `buttonVariants` da el aspecto de botón a un enlace sin cambiar lo que es.
3. `before:` crea un adorno con CSS que no existe en el DOM (y necesita `content-['']`).
4. Los tests por rol y nombre accesible se ajustan cuando cambia la interacción, no cuando cambia el estilo.
5. Antes de borrar CSS, `grep`… y piensa en los nombres de clase construidos con plantillas.

**Mini-ejercicio (opcional):** en `NotFoundPage.tsx` cambia `icon={FileQuestionMark}` por `icon={Compass}` (importado de
`lucide-react`), abre `npm run dev` en `/no-existe` y mira el cambio. Después, en el navegador, haz clic derecho en
«Ir al inicio» → «Abrir en pestaña nueva»: funciona porque es un enlace. Deja el icono como estaba.

---

## 33. Menús, portales, controles segmentados y diálogos con el rol justo (TT-19, fase 4)

### 33.1 Un menú «⋯» y los portales
Un menú desplegable parece sencillo (un botón que muestra una lista), pero tiene trabajo escondido: abrirse con Intro o
flecha abajo, moverse con las flechas, cerrarse con Escape o al pulsar fuera, devolver el foco al botón y anunciarse como
`menu` con `menuitem`. El `DropdownMenu` de Base UI (`components/ui/dropdown-menu.tsx`) lo hace por nosotros, igual que en
Spring no escribes tu propio pool de conexiones: usas el de la librería y lo configuras.

Ejemplo mínimo:
```tsx
<DropdownMenu>
  <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={t('products.actions_for', { name })} />}>
    <Ellipsis aria-hidden="true" />
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuLinkItem render={<Link to={`/products/${id}/edit`} />}>{t('products.edit')}</DropdownMenuLinkItem>
  </DropdownMenuContent>
</DropdownMenu>
```
- `render={<Button …/>}`: "usa mi `Button` como elemento", en vez de envolverlo en otro botón (un botón dentro de otro no
  es HTML válido). Es como decirle a un *template* qué componente concreto usar.
- La lista se pinta en un **portal**: un nodo al final de `<body>`, fuera de la tabla. Así no la recorta el
  `overflow: hidden` de la tarjeta ni queda debajo de otra fila. React sigue tratándola como hija del menú (eventos,
  contexto), aunque en el DOM viva en otro sitio. El `Dialog`, el `AlertDialog` y la hoja «Cuenta» usan el mismo truco.
- «Editar» es un **enlace** (`LinkItem`): navega y se puede abrir en otra pestaña. «Desactivar» es una **acción** (`Item`).

### 33.2 Control segmentado: botones con `aria-pressed`
El filtro «Activos | Inactivos | Todos» (§7.7) es un `ToggleGroup` de Base UI envuelto en `SegmentedControl`: un grupo
(`role="group"` con la etiqueta «Estado») de **botones conmutables** con `aria-pressed="true|false"`, no un grupo de
`radio`. El lector de pantalla anuncia «Activos, botón, pulsado». Tiene foco "itinerante" (Tab entra en el grupo una vez;
las flechas cambian de botón). Por eso los tests lo buscan como `getByRole('group', { name: 'Estado' })` y, dentro,
`getByRole('button', { name: 'Inactivos' })`. Nuestra versión no deja "desmarcar" el elegido: un filtro siempre tiene un
valor. El estado sigue en la URL (tema 16): el control solo lee y escribe `status`.

### 33.3 `AlertDialog` o `Dialog`: el rol cuenta
Los dos se ven igual (`dialog-styles.ts`), pero no son lo mismo para un lector de pantalla:
- **Confirmar** («¿Desactivar…?», «¿Descartar los cambios?») → `AlertDialog`, `role="alertdialog"`: interrumpe y exige
  respuesta; pulsar fuera no lo cierra y el foco va a «Cancelar» (lo seguro).
- **Pedir datos** («Convertir en producto con variantes»: talla y color) → `Dialog`, `role="dialog"`; el foco va al primer campo.

`ConfirmDialog` elige con una prop: `kind="alert"` (por defecto) o `kind="form"`. Es el patrón *strategy* de siempre: misma
interfaz, dos implementaciones (`PARTS[kind]`). Los tests cambiaron `getByRole('dialog')` por `getByRole('alertdialog')`:
cambia el rol, no el criterio (tema 32.4).

### 33.4 Una marcación, tres colocaciones
Una fila de variante en móvil es una tarjeta (nombre arriba, «Disponible» a la derecha, botones abajo) y en escritorio
ancho es una fila de tabla. No pintamos dos versiones: es la misma lista de `div` dentro de un `grid`, y cada celda dice
dónde va en cada ancho:
```tsx
<div className="col-start-2 row-start-1 xl:col-start-4">…disponible…</div>
```
"Columna 2, fila 1; desde 1280 px, columna 4." Las etiquetas («SKU», «Mínimo») se ven en la tarjeta y pasan a `sr-only`
cuando ya hay una cabecera de columnas (`xl:sr-only`), así el lector de pantalla siempre las oye.

Lección de la verificación en el navegador: con el formato de tabla desde 768 px, a 1024 px (con la barra lateral) las
cinco columnas no cabían y **toda la página** se desplazaba de lado. Los tests (jsdom) no miden anchos: esto solo se ve
en un navegador. Se arregló subiendo el corte a `xl:` (1280 px). Truco para encontrarlo: en la consola,
`document.documentElement.scrollWidth > document.documentElement.clientWidth` debe ser `false`.

### 33.5 `<select>` nativo con aspecto propio
`NativeSelect` (`components/ui/native-select.tsx`) es un `<select>` de siempre con el borde y el chevron del design system
(§7.3). En móvil abre el selector del sistema (grande, accesible, conocido) y React Hook Form lo registra con `register()`
sin adaptadores. Un desplegable "a medida" solo compensa cuando hace falta algo que el nativo no puede (buscar, iconos).

### Qué aprendiste hoy (TT-19, fase 4)
1. Un **menú** accesible es mucho más que una lista visible: usa el de la librería y configúralo (`render`, `LinkItem`).
2. Un **portal** pinta un elemento en otro sitio del DOM sin sacarlo de su componente en React.
3. **`alertdialog`** para confirmar, **`dialog`** para pedir datos: el rol cambia lo que oye el lector de pantalla y adónde va el foco.
4. Con **grid** y `col-start-*`/`row-start-*` una sola marcación sirve para móvil y escritorio.
5. Los anchos se comprueban en un **navegador real**: los tests no ven el desbordamiento lateral.

**Mini-ejercicio (opcional):** abre Productos con `npm run dev`, pulsa Tab hasta el «⋯» de una fila y usa solo el teclado:
Intro para abrir, flechas para moverte, Escape para cerrar. Fíjate en adónde vuelve el foco. Después, en las DevTools
(pestaña Elements), busca el menú abierto: está al final de `<body>`, no dentro de la tabla (eso es el portal).

---

## 34. Diálogos que se cierran en dos pasos, eventos del ratón y árboles con CSS (TT-19, fase 5)

### 34.1 Cerrar en dos pasos: `onOpenChange` y `onOpenChangeComplete`
El `<dialog>` nativo de v0.1 avisaba con un evento `close` cuando ya estaba cerrado. Los diálogos de Base UI separan
dos momentos:
- `onOpenChange(false)`: "el usuario quiere cerrar" (Escape, «Cancelar», deslizar la hoja). Nosotros decidimos si se
  cierra (no mientras se guarda) poniendo `open` a `false`. Base UI devuelve el foco al botón que lo abrió.
- `onOpenChangeComplete(false)`: "ya terminó de cerrarse" (incluida la animación de salida).

Ejemplo mínimo:
```tsx
const [open, setOpen] = useState(true)
<Dialog open={open} onOpenChange={(o) => !o && !busy && setOpen(false)} onOpenChangeComplete={(o) => !o && onClose()}>
```
Analogía Java: es como `@TransactionalEventListener(phase = AFTER_COMMIT)` frente a un listener normal: hay cosas que
solo se deben hacer **después** de que algo termine. La hoja de acciones del móvil lo usa así: guarda la acción elegida
(«Renombrar»), se cierra y, solo cuando ha terminado de bajar, abre el diálogo. Si lo abriera a la vez, la hoja (al
cerrarse) le quitaría el foco al diálogo nuevo para devolvérselo al «⋯».

### 34.2 A dónde va el foco: `initialFocus` y `finalFocus`
Un diálogo que pide datos pone el foco en el primer campo… salvo que tenga sentido otro: con «Añadir subcategoría» la
superior ya está elegida, así que vamos directos al nombre. `initialFocus` recibe una función que devuelve el elemento;
aprovechamos para apuntar quién tenía el foco antes (`document.activeElement`) y `finalFocus` se lo devuelve al cerrar.
Si ese botón ya no existe, el foco va a `#main` (nunca se pierde en el `<body>`).

### 34.3 El clic que se perdía: `mousedown`, `blur` y `click`
Un clic son tres eventos: `mousedown` (pulsas), `mouseup` (sueltas) y `click`, que **solo** llega si los dos primeros
cayeron sobre el mismo elemento. Al pulsar «Guardar producto» con «Nombre» vacío y enfocado:
1. `mousedown` en el botón → el campo pierde el foco (`blur`).
2. React Hook Form (`mode: 'onTouched'`) valida en el `blur` y pinta «Este campo es obligatorio.» bajo el campo.
3. Todo lo de abajo baja unos píxeles: el `mouseup` cae fuera del botón → no hay `click`.

`SubmitButton` (`components/SubmitButton.tsx`) cancela lo que el navegador hace por defecto en el `mousedown` (mover el
foco): `onMouseDown={(e) => e.preventDefault()}`. Nada se mueve, el `click` llega y `handleSubmit` valida todo y enfoca el
primer error. El test lo reproduce pulsando y soltando por separado con `user.pointer({ keys: '[MouseLeft>]' })`.
Como en Java con `event.consume()`: no paras el evento, solo su acción por defecto.

### 34.4 Un árbol solo con CSS: sangría y guía vertical
Cada nivel del árbol es un `<ul>` dentro del `<li>` de su madre. La profundidad se dibuja con dos utilidades:
`ms-5` (margen al inicio: sangría) y `border-s-2` (borde al inicio: la línea vertical). Como el `<ul>` de un nivel está
dentro del anterior, la sangría se suma sola: el CSS hace de bucle. La `s` es de *start* (inicio): en un idioma que se
escribe de derecha a izquierda la línea pasaría al otro lado sin cambiar nada.
Ojo, sin Preflight (hasta la fase 6) un `<ul>` trae margen, sangría y viñetas del navegador: hay que quitarlos
(`m-0 list-none p-0`).

### 34.5 Una transición en vez de una animación
La categoría recién creada se ilumina en `brand-subtle` y vuelve a su fondo poco a poco. En v0.1 era un `@keyframes`;
ahora basta con una **transición**: la fila nace con una capa `brand-subtle` encima de su fondo (un pseudo-elemento
`before:` con `opacity-100` y `transition-opacity duration-1000`); a los 1,6 s el estado `highlightId` vuelve a `null`, la
capa pasa a `opacity-0` y el navegador la desvanece. Sin CSS propio y, con «reducir movimiento»,
`motion-reduce:before:transition-none` la quita de golpe.

¿Por qué una capa aparte y no cambiar el fondo de la fila? (Lupa, PR #25). Una transición dura lo que diga el estado de
destino: si el fondo de la fila tuviera `duration-1000`, el hover también tardaría un segundo en aparecer y desaparecer.
Con la capa, el hover de la fila sigue siendo rápido (`duration-fast`) y solo la capa tarda 1 s. `isolate` + `-z-10`
pintan la capa por encima del fondo de la fila pero por debajo del texto.

### 34.6 Abrir algo "desde el código": dile a dónde va el foco
Un `DropdownMenuTrigger` o un `DrawerTrigger` le dicen a Base UI qué botón abre el panel; con eso sabe a dónde devolver el
foco. La hoja de acciones la abre la página cambiando `open` (no hay *trigger*), y Vera encontró dos fallos en un navegador
real: con Intro el foco se quedaba en el «⋯» de detrás, y al cerrar con «Cerrar» con el ratón caía en `<body>`.
Solución: el «⋯» se pasa a la página al pulsarlo (`onOpenSheet(c, e.currentTarget)`), se guarda en un **ref** y la hoja usa
`initialFocus={primeraAccion}` y `finalFocus={() => ref.current}`. Analogía Java: pasar explícitamente el `callback` en vez
de confiar en un `ThreadLocal` que a veces está vacío.

Y otro caso del tema 31.2 (identidad de elementos): al pulsar «Activar» la fila pintaba un botón nuevo «Desactivar» y el
pulsado desaparecía con el foco dentro. Dándoles la misma `key` (`'toggle'`), React conserva el mismo `<button>` y solo
cambia su texto: el foco no se mueve.

### Qué aprendiste hoy (TT-19, fase 5)
1. Los diálogos de Base UI se cierran en dos pasos: **pedir** (`onOpenChange`) y **terminar** (`onOpenChangeComplete`).
2. `initialFocus` / `finalFocus` deciden a dónde va el foco al abrir y al cerrar; si abres algo desde el código, dáselos siempre.
3. Un `click` necesita `mousedown` y `mouseup` en el mismo sitio; `preventDefault()` en el `mousedown` evita mover el foco.
4. La profundidad de un árbol se dibuja con CSS anidado (`ms-*` + `border-s-*`), sin calcular niveles en JavaScript.
5. Para "volver poco a poco" a un estado basta una **transición**; los `@keyframes` son para movimientos con varios pasos.

**Mini-ejercicio (opcional):** en Productos → «Nuevo producto», haz clic en «Nombre» y, sin escribir, mantén pulsado
«Guardar producto» unos segundos antes de soltar. Fíjate en que no aparece ningún error hasta que sueltas. Después,
en Categorías a 360 px (DevTools, modo dispositivo), abre el «⋯» de una categoría, elige «Renombrar» y pulsa Escape:
¿a qué botón vuelve el foco?

---

## 35. Un reset de CSS, clases que se pisan y radios que no son botones (TT-19, fase 6)

### 35.1 Preflight: partir de cero a propósito
El navegador trae su propia hoja de estilos: márgenes en `<p>` y `<h1>`, viñetas en `<ul>`, borde gris en `<fieldset>`,
títulos grandes, enlaces azules subrayados, botones con la fuente del sistema a 13,3 px… Cada navegador con valores algo
distintos. **Preflight** es el *reset* de Tailwind: lo pone todo a cero (`margin: 0`, `border: 0 solid`, `h1 { font-size:
inherit }`, `a { color: inherit }`, `svg { display: block }`, botones e inputs heredan la fuente).

Analogía Java: es como no fiarse de la configuración por defecto de la JVM y fijar explícitamente `-Dfile.encoding=UTF-8`,
la zona horaria y el `Locale`. Algo más de trabajo al principio, pero el mismo resultado en todas partes.

Ejemplo mínimo de lo que cambia:
```html
<h2>Título</h2>                                   <!-- sin Preflight: 24 px y negrita. Con Preflight: como el texto -->
<h2 class="text-lg font-semibold">Título</h2>     <!-- con Preflight: lo que pides, nada más -->
```
Por qué no se activó desde el principio (ADR-004): con las pantallas v0.1 aún vivas, el reset las habría desmontado. Hasta
la fase 5 cada componente migrado se "limpiaba" a mano (`m-0`, `list-none`, `border-solid`…); ahora esas clases sobran y se
han quitado. Lo que la app sí necesita de base (colores del `body`, el foco ámbar) vive en `@layer base` de `index.css`:
al estar en una capa anterior a `utilities`, cualquier clase de Tailwind lo pisa sin pelear por especificidad.

### 35.2 Cuando `cn()` se equivoca: clases que se "pisan"
`cn('px-2', 'px-4')` deja solo `px-4`: sabe que las dos son *padding horizontal*. Para eso tiene una tabla de grupos
(tamaño de letra, color, alto…). Nuestros tokens tienen nombres propios (`text-control`, `h-control`) que la tabla no
conocía, y pasaban dos cosas:
```ts
cn('text-control text-foreground')   // antes: 'text-foreground'  ← creyó que text-control era un COLOR y lo borró
cn('h-control', 'h-11')              // antes: 'h-control h-11'   ← no vio el conflicto: ganaba la que el CSS pusiera después
```
Consecuencia real: botones e inputs no tenían su tamaño de letra (16 px en móvil, 14 px en escritorio) y el login medía
40 px en vez de 44. Sin Preflight no se notaba tanto porque el navegador ponía 13,3 px por su cuenta; con Preflight los
botones heredaron 16 px y saltó a la vista. Arreglo: `createCn` en `lib/utils.ts` registra los nombres (como registrar un
tipo propio en el `ObjectMapper` de Jackson). Moraleja: **un reset destapa errores que el navegador tapaba**.

### 35.3 Radio frente a botón pulsado
Un filtro «Activos · Inactivos · Todos» siempre tiene **exactamente una** opción elegida. Con botones `aria-pressed` el
lector de pantalla dice «pulsado», que promete que se puede "despulsar". Un **grupo de radios** dice la verdad: «Activos,
botón de opción, marcado, 1 de 3». Además el teclado cambia: Tab entra por la marcada y las flechas **mueven y eligen**.

Ejemplo mínimo (Base UI):
```tsx
<RadioGroup value={status} onValueChange={setStatus} aria-labelledby="st-label">
  <Radio.Root value="active">Activos</Radio.Root>
  <Radio.Root value="inactive">Inactivos</Radio.Root>
</RadioGroup>
```
El aspecto no cambió: se estiliza la opción marcada con `data-checked:` en lugar de `data-pressed:`.

### 35.4 Estado que va "por delante" de la URL
En el navegador real salió un fallo que los tests no veían: con → y ← muy seguidas, la vuelta a «Activos» se perdía. El
valor del filtro vive en la URL, y la navegación tarda un instante. Cuando llegaba la segunda flecha, el componente aún
recibía `value="active"` (la URL vieja), así que Base UI creía que «Activos» ya estaba marcado y no avisaba. Solución:
una **copia local** que se actualiza al momento y que se resincroniza si el valor de fuera cambia por otra vía (botón
atrás, «Limpiar filtros»). Es el patrón «ajustar estado cuando cambia una prop» (tema 16), igual que el buscador.

### 35.5 Componente controlado reutilizable: `PasswordInput`
El botón ojo no decide solo si la contraseña se ve: recibe `visible` y `onVisibleChange` del padre (como un parámetro de
entrada y un *callback*). Así el login puede volver a ocultarla tras un error de credenciales, y «Cambiar contraseña» podrá
usar el mismo campo. La etiqueta del botón dice la **acción** («Mostrar contraseña» / «Ocultar contraseña») y por eso no
lleva `aria-pressed`: juntar las dos cosas daría «Ocultar contraseña, pulsado».

### Qué aprendiste hoy (TT-19, fase 6)
1. Preflight quita los estilos por defecto del navegador: lo que no pides con una clase, no existe.
2. Las capas CSS (`@layer base` antes que `utilities`) dejan una base que cualquier utilidad puede pisar.
3. `cn()` solo resuelve conflictos entre clases que conoce: los tokens propios hay que registrarlos.
4. Un filtro con una sola opción siempre elegida es un grupo de radios, no botones pulsados.
5. Si el valor de un control vive en la URL, una copia local evita perder pulsaciones rápidas.

**Mini-ejercicio (opcional):** en el login, escribe algo en «Contraseña», pulsa el ojo con el teclado (Tab hasta él e
Intro) y escucha con el lector de pantalla del sistema (Narrador en Windows: Ctrl+Win+Intro) qué dice antes y después.
Luego, en Productos, pon el foco en «Activos» y pulsa → y ← muy rápido: la URL debe volver a `/products`.

---

## Mini-ejercicios opcionales
1. En `src/i18n/locales/es.json` cambia `login.subtitle`, arranca `npm run dev` y mira cómo cambia sin tocar componentes.
2. En `LoginPage.test.tsx` duplica el test de CA-2 y cambia el mensaje esperado: comprueba que falla y lee el error.
3. Abre dos pestañas del panel con sesión, cierra sesión en una y mira cómo la otra va sola al login (evento `storage`).
4. En `src/features/products/features.ts` pon `SHOW_STOCK_BADGES = true`, abre Productos y mira aparecer «Sin stock» (todo
   el stock es 0 hasta HU-04). Vuelve a ponerlo a `false`.
5. Busca algo en Productos, pasa a la página 2, entra a editar un producto y pulsa «Volver a productos»: fíjate en la URL.
   Después recarga la página: la vista se conserva (tema 16).
6. Abre el mismo producto en dos pestañas, guarda en una y luego en la otra: verás el aviso de conflicto de versión (tema 17).
7. (HU-15) En `CategoryNode.tsx` añade `console.count(c.name)` temporalmente, abre Categorías y mira cuántas veces se pinta
   cada nodo (y bórralo: `console.log` está prohibido en el código). Es la recursión en directo.
8. (HU-15) En un producto nuevo elige «Electrodomésticos › Cocina», escribe un modelo y cambia a «Alimentos › Granos»: lee el
   aviso ámbar; vuelve a Cocina y comprueba que el modelo sigue ahí (tema 20).
9. (HU-15) En la página de categorías, intenta crear «lacteos» dentro de Alimentos (aviso) y «LÁCTEOS» (error) (tema 21).
10. (HU-16) Crea una camiseta: marca S y M, escribe «Blanco, Azul marino» y el prefijo «cam». Mira el resumen y los SKU
    propuestos; vuelve a pulsar S y fíjate en que no se duplica nada (tema 24).
11. (HU-16) Edita un producto con variantes, escribe algo en el nombre y edita una talla: el nombre sigue ahí y «Guardar
    producto» no da conflicto (tema 25). Ahora intenta «Convertir en producto simple»: te pide guardar antes.
12. (HU-16) Desactiva una variante y pulsa «Deshacer» en el aviso (tema 28). Navega con Tab por las filas y quita una con
    el teclado: mira adónde va el foco (tema 27).
