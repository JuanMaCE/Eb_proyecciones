'use client';

import type { RefObject } from 'react';
import { type BloqueDeTexto, esMarca, nombreLibre } from './interpretar-letra';

const TIPOS = ['Estrofa', 'Pre-coro', 'Coro', 'Puente', 'Final'];

interface Props {
  ref: RefObject<HTMLTextAreaElement | null>;
  texto: string;
  bloques: BloqueDeTexto[];
  error: string | null;
  alCambiar: (texto: string) => void;
  alMoverCursor: (linea: number) => void;
}

export function EditorDeLetra({ ref, texto, bloques, error, alCambiar, alMoverCursor }: Props) {
  const nombres = [...new Set(bloques.filter((b) => b.diapositivas.length).map((b) => b.nombre))];

  /** Inserta la marca al final de la sección donde está el cursor. */
  const insertar = (nombre: string) => {
    const campo = ref.current;
    if (!campo) return;
    const siguiente = /^[ \t]*\[.+\][ \t]*$/m.exec(texto.slice(campo.selectionEnd));
    const enMarca = siguiente?.index === 0;
    const limite = siguiente && !enMarca ? campo.selectionEnd + siguiente.index : texto.length;
    const antes = texto.slice(0, limite).trimEnd();
    const despues = texto.slice(limite).trimStart();

    campo.focus();
    campo.setSelectionRange(antes.length, texto.length - despues.length);
    // execCommand conserva Ctrl+Z, que se perdería al reemplazar el valor.
    document.execCommand(
      'insertText',
      false,
      `${antes ? '\n\n' : ''}[${nombre}]\n${despues ? '\n' : ''}`,
    );
    const cursor = antes.length + (antes ? 2 : 0) + nombre.length + 3;
    campo.setSelectionRange(cursor, cursor);
    campo.blur();
    campo.focus();
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b border-costura bg-cabecera px-5 py-2.5 lg:px-7">
        <span className="mr-1 text-sm text-tenue">Agregar</span>
        {TIPOS.map((tipo) => (
          <button
            key={tipo}
            type="button"
            onClick={() =>
              insertar(
                nombreLibre(
                  tipo,
                  bloques.map((b) => b.nombre),
                ),
              )
            }
            className="rounded-md bg-relieve px-3.5 shadow-filo py-1.5 text-sm font-semibold transition-[scale,background-color] duration-150 ease-suave hover:bg-zafiro active:scale-[0.97]"
          >
            {tipo}
          </button>
        ))}
        {nombres.length > 0 && (
          <select
            aria-label="Repetir una sección"
            value=""
            onChange={(e) => insertar(e.target.value)}
            className="ml-auto rounded-md border border-costura bg-barra/80 px-3 py-1.5 text-sm font-semibold"
          >
            <option value="" disabled>
              Repetir sección
            </option>
            {nombres.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        )}
      </div>

      <div className="min-h-80 flex-1 overflow-y-auto px-5 py-5 lg:px-7">
        {/* La copia de abajo pinta las marcas; el campo real va encima, con texto transparente. */}
        <div className="grid min-h-full text-xl leading-9 [&>*]:col-start-1 [&>*]:row-start-1 [&>*]:break-words [&>*]:whitespace-pre-wrap">
          <div aria-hidden="true">
            {texto.split('\n').map((linea, i) => (
              <div key={i} className="min-h-9">
                {esMarca(linea) ? (
                  <span className="rounded-sm bg-zafiro/35 text-celeste shadow-[0_0_0_4px] shadow-zafiro/35">
                    {linea}
                  </span>
                ) : (
                  linea
                )}
              </div>
            ))}
          </div>
          <textarea
            ref={ref}
            aria-label="Letra"
            aria-describedby="estado-letra"
            aria-invalid={error !== null}
            spellCheck
            placeholder="Elige una sección arriba y escribe la letra, o pégala aquí."
            value={texto}
            onChange={(e) => alCambiar(e.target.value)}
            onSelect={(e) => {
              const { value, selectionStart } = e.currentTarget;
              alMoverCursor(value.slice(0, selectionStart).split('\n').length - 1);
            }}
            className="resize-none overflow-hidden bg-transparent text-transparent caret-tinta outline-none selection:bg-zafiro/50 placeholder:text-tenue"
          />
        </div>
      </div>

      <p
        id="estado-letra"
        role="status"
        className={`border-t border-costura bg-panel px-5 py-2 text-sm lg:px-7 ${error ? 'text-aviso' : 'text-tenue'}`}
      >
        {error ?? 'Deja una línea en blanco para pasar a otra diapositiva.'}
      </p>
    </div>
  );
}
