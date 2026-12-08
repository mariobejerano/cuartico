/**
 * Para los botones de un formulario («Guardar», «Cancelar»): pulsarlos con el ratón NO quita el foco al campo.
 *
 *   <Button {...keepFocusOnPress} onClick={onCancel}>Cancelar</Button>
 *
 * Por qué (Vera y Lupa, PR #23 y #25): un clic son `mousedown` + `mouseup` + `click`, y el `click` solo llega si los dos
 * primeros caen en el mismo elemento. En el `mousedown` el campo enfocado pierde el foco; React Hook Form valida al
 * salir del campo y pinta un error debajo; todo lo de abajo baja y el `mouseup` cae fuera del botón: el clic se pierde.
 * Cancelar la acción por defecto del `mousedown` (mover el foco) evita el salto. El teclado y el táctil no cambian.
 */
export const keepFocusOnPress = {
  onMouseDown: (e: { preventDefault: () => void }) => e.preventDefault(),
}
