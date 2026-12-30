'use client';

import { useState } from 'react';
import { AvisoDeHoja } from './aviso-de-hoja';
import type { Cancion } from './datos';
import { franja } from './estilos';
import { Icono, TRAZOS } from './iconos';
import { TonosDeFila } from './tonos';
import type { EstadoDeHoja } from './use-listas';

export const fechaLarga = (iso: string): string =>
  new Intl.DateTimeFormat('es', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(new Date(iso));

const fechaCorta = (iso: string): string =>
  new Intl.DateTimeFormat('es', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(new Date(iso));

interface Props {
  /** Vacías hasta que el navegador dice qué día es. */
  fecha: string;
  hoy: string;
  estado: 'cargando' | 'lista' | 'sin-cargar';
  alReintentar: () => void;
  alCambiarFecha: (fecha: string) => void;
  listas: Record<string, string[]>;
  alCambiarLista: (lista: string[]) => void;
  hoja: EstadoDeHoja;
  alElegirNombre: (nombre: string, cancionId: string) => void;
  alVolverALaHoja: () => void;
  biblioteca: Cancion[];
  abierta: string | null;
  enVivo: string | undefined;
  alAbrir: (id: string) => void;
}

export function ListaDelDia(props: Props) {
  const { fecha, listas, alCambiarLista, biblioteca } = props;
  const lista = listas[fecha] ?? [];
  const [arrastrada, setArrastrada] = useState<number | null>(null);
  const [destino, setDestino] = useState<number | null>(null);

  const mover = (desde: number, hasta: number) => {
    const cancion = lista[desde];
    if (cancion === undefined || hasta < 0 || hasta >= lista.length) return;
    const nueva = lista.filter((_, i) => i !== desde);
    nueva.splice(hasta, 0, cancion);
    alCambiarLista(nueva);
  };
  const soltar = () => {
    if (arrastrada !== null && destino !== null) mover(arrastrada, destino);
    setArrastrada(null);
    setDestino(null);
  };

  const anteriores = Object.keys(listas)
    .filter((f) => f < fecha && listas[f]?.length)
    .sort()
    .reverse()
    .slice(0, 3);

  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <div className={franja}>
        <h1 className="text-tinta">{fecha === props.hoy ? 'Lista de hoy' : 'Lista'}</h1>
        <span className="tabular-nums">{lista.length}</span>
        <label className="ml-auto flex items-center gap-1.5 font-medium">
          <span className="first-letter:uppercase">{fecha && fechaCorta(fecha)}</span>
          <input
            type="date"
            aria-label="Fecha de la lista"
            value={fecha}
            onChange={(e) => e.target.value && props.alCambiarFecha(e.target.value)}
            onClick={(e) => e.currentTarget.showPicker()}
            className="w-7 cursor-pointer rounded-sm p-1.5 hover:bg-relieve [&::-webkit-calendar-picker-indicator]:m-0 [&::-webkit-datetime-edit]:hidden"
          />
        </label>
      </div>

      <div className="min-h-0 overflow-y-auto">
        <AvisoDeHoja
          fecha={fecha}
          hoja={props.hoja}
          alCambiarFecha={props.alCambiarFecha}
          alElegir={props.alElegirNombre}
          alVolverALaHoja={props.alVolverALaHoja}
        />
        <ol>
          {lista.map((id, posicion) => {
            const cancion = biblioteca.find((c) => c.id === id);
            if (!cancion) return null;
            return (
              <li
                key={id}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.effectAllowed = 'move';
                  setArrastrada(posicion);
                }}
                onDragOver={(e) => {
                  if (arrastrada === null) return;
                  e.preventDefault();
                  setDestino(posicion);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  soltar();
                }}
                onDragEnd={() => {
                  setArrastrada(null);
                  setDestino(null);
                }}
                data-abierta={id === props.abierta}
                className={`group flex items-center border-b border-costura/60 hover:bg-relieve/50 data-[abierta=true]:bg-zafiro ${
                  posicion === arrastrada ? 'opacity-40' : ''
                } ${destino === posicion && arrastrada !== posicion ? 'ring-2 ring-white ring-inset' : ''}`}
              >
                <button
                  type="button"
                  aria-label={`Mover ${cancion.titulo}. Usa las flechas arriba y abajo`}
                  onKeyDown={(e) => {
                    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
                    e.preventDefault();
                    // Que la flecha no cambie también la diapositiva en pantalla.
                    e.stopPropagation();
                    mover(posicion, posicion + (e.key === 'ArrowUp' ? -1 : 1));
                  }}
                  className="self-stretch pr-0.5 pl-2 opacity-40 hover:opacity-100 focus-visible:opacity-100"
                >
                  <Icono trazo={TRAZOS.asa} className="size-4 cursor-grab" />
                </button>
                <button
                  type="button"
                  aria-current={id === props.abierta}
                  onClick={() => props.alAbrir(id)}
                  className="flex min-w-0 flex-1 items-center gap-2.5 py-1.5 pr-3 pl-1 text-left -outline-offset-2"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[0.9375rem] leading-5 font-medium">
                      {cancion.titulo}
                    </span>
                    <span className="block truncate text-xs leading-4 opacity-75">
                      {cancion.autor}
                    </span>
                  </span>
                  {id === props.enVivo && (
                    <span
                      role="img"
                      aria-label="En pantalla"
                      className="size-2 rounded-full bg-vivo ring-2 ring-costura/50"
                    />
                  )}
                  <TonosDeFila cancion={cancion} />
                </button>
              </li>
            );
          })}
        </ol>

        {props.estado === 'cargando' && <p className="p-3 text-sm text-tenue">Cargando lista…</p>}
        {props.estado === 'sin-cargar' && (
          <p role="alert" className="p-3 text-sm text-tenue">
            No se pudo cargar la lista.{' '}
            <button
              type="button"
              onClick={props.alReintentar}
              className="font-semibold text-tinta underline"
            >
              Reintentar
            </button>
          </p>
        )}
        {props.estado === 'lista' && lista.length === 0 && (
          <div className="space-y-2 p-3 text-sm">
            <p className="text-tenue">
              Esta lista está vacía. Agrega canciones{anteriores.length > 0 && ' o repite una lista'}.
            </p>
            {anteriores.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => alCambiarLista([...(listas[f] ?? [])])}
                className="block w-full rounded-md bg-relieve px-3 py-2 text-left shadow-filo hover:bg-zafiro"
              >
                <span className="block font-medium">Repetir la del {fechaLarga(f)}</span>
                <span className="block text-sm text-tenue">{listas[f]?.length} canciones</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
