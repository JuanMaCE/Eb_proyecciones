'use client';

import type { RefObject } from 'react';
import { entrada } from './estilos';
import { Icono, TRAZOS } from './iconos';

interface Props {
  ref: RefObject<HTMLInputElement | null>;
  frase: string;
  alCambiar: (frase: string) => void;
  candidata: number;
  alElegir: (candidata: number) => void;
  total: number;
  alProyectar: () => void;
}

/** Encuentra una parte de la canción cuando el cantante cambia el orden. */
export function BuscadorDeFrase(props: Props) {
  const { frase, candidata, total } = props;

  return (
    <div className="relative min-w-60 flex-1">
      <Icono
        trazo={TRAZOS.buscar}
        className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-tenue"
      />
      <input
        ref={props.ref}
        type="text"
        role="searchbox"
        aria-label="Buscar en esta canción"
        aria-describedby="ayuda-frase"
        placeholder="Buscar en esta canción"
        value={frase}
        onChange={(e) => props.alCambiar(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            props.alCambiar('');
            e.currentTarget.blur();
          } else if (e.key === 'ArrowDown' && total) props.alElegir((candidata + 1) % total);
          else if (e.key === 'ArrowUp' && total) props.alElegir((candidata - 1 + total) % total);
          else if (e.key === 'Enter' && total) {
            props.alProyectar();
            // Al soltar el campo, las flechas siguen desde la parte encontrada.
            e.currentTarget.blur();
          } else return;
          e.preventDefault();
        }}
        className={`${entrada} h-9 w-full pr-32 pl-8 text-sm`}
      />
      <span
        id="ayuda-frase"
        aria-live="polite"
        className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-tenue"
      >
        {!frase.trim() ? (
          <kbd>Ctrl+F</kbd>
        ) : total ? (
          `${candidata + 1} de ${total}, Enter`
        ) : (
          'Sin resultados'
        )}
      </span>
    </div>
  );
}
