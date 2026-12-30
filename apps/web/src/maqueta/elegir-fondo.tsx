'use client';

import { useRef, useState } from 'react';
import { Escena } from './escena';
import { entrada } from './estilos';
import type { Fondo } from './fondos';
import { Icono, TRAZOS } from './iconos';
import { simplificar } from './simplificar';

/** Muestra el fondo en pantalla y abre una ventana con todos: así no importa cuántos haya. */
export function ElegirFondo(props: {
  fondos: Fondo[];
  actual: Fondo;
  alElegir: (id: string) => void;
}) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const [abierto, setAbierto] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const encontrados = props.fondos.filter((f) =>
    simplificar(f.nombre).includes(simplificar(busqueda)),
  );
  const elegir = (id: string) => {
    props.alElegir(id);
    dialogo.current?.close();
  };

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          setBusqueda('');
          setAbierto(true);
          dialogo.current?.showModal();
        }}
        className="flex w-full items-center gap-3 rounded-md bg-panel p-2 text-left shadow-filo transition-colors duration-150 hover:bg-relieve"
      >
        <Escena
          lineas={[]}
          fondo={props.actual}
          className="aspect-video w-20 shrink-0 rounded-sm"
        />
        <span className="min-w-0 flex-1">
          <span className="block text-xs text-tenue">Fondo</span>
          <span className="block truncate text-sm font-semibold">{props.actual.nombre}</span>
        </span>
        <span className="pr-1.5 text-sm font-semibold text-celeste">Cambiar</span>
      </button>

      <dialog
        ref={dialogo}
        aria-labelledby="titulo-elegir-fondo"
        onClose={() => setAbierto(false)}
        // Un clic fuera de la ventana cae en el propio dialog.
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="ventana-animada m-auto w-full max-w-4xl overflow-hidden rounded-xl border border-relieve bg-lateral text-tinta shadow-2xl shadow-black/60 backdrop:bg-barra/80"
      >
        {abierto && (
          <div className="flex h-[min(80dvh,40rem)] flex-col">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-costura bg-cabecera px-5 py-3">
              <h2 id="titulo-elegir-fondo" className="text-xl font-bold">
                Elegir fondo
              </h2>
              <div className="relative min-w-40 flex-1">
                <Icono
                  trazo={TRAZOS.buscar}
                  className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-tenue"
                />
                <input
                  type="search"
                  autoFocus
                  aria-label="Buscar fondo"
                  placeholder="Buscar por nombre"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  className={`${entrada} h-9 w-full pr-2 pl-8 text-sm`}
                />
              </div>
              <button
                type="button"
                aria-label="Cerrar"
                title="Cerrar (Esc)"
                onClick={() => dialogo.current?.close()}
                className="rounded-md p-2.5 text-tenue transition-colors duration-150 hover:bg-relieve hover:text-tinta"
              >
                <Icono trazo={TRAZOS.cerrar} className="size-4" />
              </button>
            </div>
            <div className="grid min-h-0 flex-1 auto-rows-max grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-4 overflow-y-auto p-5">
              {encontrados.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  title={f.nombre}
                  aria-pressed={f.id === props.actual.id}
                  onClick={() => elegir(f.id)}
                  className="min-w-0 overflow-hidden rounded-md text-left text-sm font-semibold text-tenue ring-1 ring-costura hover:text-tinta hover:ring-2 hover:ring-tenue aria-pressed:text-tinta aria-pressed:ring-3 aria-pressed:ring-tinta"
                >
                  <Escena lineas={[]} fondo={f} className="aspect-video" />
                  <span className="block truncate bg-panel px-3 py-1.5">{f.nombre}</span>
                </button>
              ))}
              {encontrados.length === 0 && (
                <p className="col-span-full text-tenue">
                  Ningún fondo coincide con “{busqueda}”.
                </p>
              )}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
