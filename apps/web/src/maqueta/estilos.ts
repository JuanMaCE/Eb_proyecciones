/** Piezas visuales compartidas por el operador, el editor y las ventanas. */
const presion =
  'transition-[scale,background-color,color] duration-150 ease-suave enabled:active:scale-[0.97] motion-reduce:transition-colors motion-reduce:enabled:active:scale-100';

export const botonPrincipal = `${presion} rounded-md bg-zafiro px-5 py-2 shadow-filo enabled:hover:bg-zafiro-claro disabled:opacity-45`;
export const botonDePeligro = `${presion} rounded-md bg-vivo px-5 py-2 text-barra shadow-filo enabled:hover:bg-aviso`;
export const botonSecundario = `${presion} rounded-md px-4 py-2 enabled:hover:bg-relieve`;

/** Botón de la barra superior: icono sobre su etiqueta. */
export const botonDeBarra =
  'flex min-w-18 flex-col items-center gap-1 rounded-md px-3 py-1.5 text-xs font-semibold text-tenue transition-colors duration-150 hover:bg-panel hover:text-tinta aria-pressed:bg-relieve aria-pressed:text-tinta';

/** Franja que titula cada bloque de un panel. */
export const franja =
  'flex h-9 shrink-0 items-center gap-2 border-y border-costura bg-barra/45 px-3 text-[0.8125rem] font-semibold text-tenue';

export const entrada =
  'rounded-md border border-costura bg-barra/80 text-tinta shadow-hundido placeholder:text-tenue/70';
