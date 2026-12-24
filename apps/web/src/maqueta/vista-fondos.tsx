'use client';

import { useRef, useState } from 'react';
import { Escena } from './escena';
import { botonDePeligro, botonPrincipal, botonSecundario } from './estilos';
import type { Fondo } from './fondos';
import { Icono, TRAZOS } from './iconos';

interface Props {
  fondos: Fondo[];
  enPantalla: string;
  /** Cuántas canciones tienen asignado ese fondo. */
  contarUsos: (id: string) => number;
  alElegir: (id: string) => void;
  alAgregar: (archivo: File) => Promise<void>;
  alEliminar: (id: string) => Promise<void>;
  /** La lista guardada no se pudo leer. */
  sinCargar: boolean;
  alReintentar: () => void;
}

const mensaje = (error: unknown) =>
  error instanceof Error ? error.message : 'Inténtalo de nuevo.';

const tieneArchivos = (e: React.DragEvent) => e.dataTransfer.types.includes('Files');

export function VistaFondos(props: Props) {
  const [progreso, setProgreso] = useState('');
  const [fallidos, setFallidos] = useState<string[]>([]);
  const [eliminando, setEliminando] = useState(false);
  const [errorAlEliminar, setErrorAlEliminar] = useState('');
  const [soltando, setSoltando] = useState(false);
  const [porEliminar, setPorEliminar] = useState<Fondo | null>(null);
  const selector = useRef<HTMLInputElement>(null);
  const confirmacion = useRef<HTMLDialogElement>(null);

  const agregar = async (archivos: File[]) => {
    if (archivos.length === 0 || progreso) return;
    setFallidos([]);
    // De uno en uno: conserva el orden y no satura la computadora.
    for (const [i, archivo] of archivos.entries()) {
      setProgreso(archivos.length > 1 ? `Guardando ${i + 1} de ${archivos.length}…` : 'Guardando…');
      try {
        await props.alAgregar(archivo);
      } catch (error) {
        setFallidos((f) => [...f, `${archivo.name}: ${mensaje(error)}`]);
      }
    }
    setProgreso('');
  };

  const eliminar = async () => {
    if (!porEliminar) return;
    setEliminando(true);
    setErrorAlEliminar('');
    try {
      await props.alEliminar(porEliminar.id);
      confirmacion.current?.close();
    } catch (error) {
      setErrorAlEliminar(`No se eliminó. ${mensaje(error)}`);
    }
    setEliminando(false);
  };

  const usos = porEliminar ? props.contarUsos(porEliminar.id) : 0;

  return (
    <main
      className="relative flex min-h-0 flex-col bg-cabina"
      onDragOver={(e) => {
        if (!tieneArchivos(e)) return;
        e.preventDefault();
        e.stopPropagation();
        setSoltando(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setSoltando(false);
      }}
      onDrop={(e) => {
        if (!tieneArchivos(e)) return;
        e.preventDefault();
        e.stopPropagation();
        setSoltando(false);
        void agregar([...e.dataTransfer.files]);
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-costura bg-cabecera px-5 py-3">
        <div>
          <h2 className="text-xl font-bold">Fondos</h2>
          <p className="text-sm text-tenue">Haz clic en uno para ponerlo en pantalla.</p>
        </div>
        <button
          type="button"
          disabled={progreso !== ''}
          onClick={() => selector.current?.click()}
          className={`${botonPrincipal} flex items-center gap-2 text-sm font-semibold`}
        >
          <Icono trazo={TRAZOS.mas} className="size-4" />
          {progreso || 'Agregar fondos'}
        </button>
        <input
          ref={selector}
          type="file"
          multiple
          hidden
          accept="image/jpeg,image/png,image/webp,image/avif,image/gif,video/mp4,video/webm"
          aria-label="Archivos de fondo"
          onChange={(e) => {
            void agregar([...(e.target.files ?? [])]);
            // Permite volver a elegir el mismo archivo.
            e.target.value = '';
          }}
        />
      </div>

      {props.sinCargar && (
        <p
          role="alert"
          className="flex items-center gap-3 border-b border-costura bg-panel px-5 py-2.5 text-sm text-aviso"
        >
          No se pudieron cargar tus fondos guardados.
          <button
            type="button"
            onClick={props.alReintentar}
            className="font-semibold text-tinta underline underline-offset-4"
          >
            Reintentar
          </button>
        </p>
      )}
      {fallidos.length > 0 && (
        <ul
          role="alert"
          className="max-h-32 shrink-0 overflow-y-auto border-b border-costura bg-panel px-5 py-2.5 text-sm text-aviso"
        >
          {fallidos.map((f, i) => (
            <li key={i}>{f}</li>
          ))}
        </ul>
      )}

      <ul className="grid min-h-0 flex-1 grid-cols-[repeat(auto-fill,minmax(min(13rem,100%),1fr))] content-start gap-4 overflow-y-auto p-5">
        {props.fondos.map((f) => {
          const alAire = f.id === props.enPantalla;
          return (
            <li key={f.id} className="relative">
              <button
                type="button"
                aria-pressed={alAire}
                onClick={() => props.alElegir(f.id)}
                className={`block w-full overflow-hidden rounded-sm bg-panel text-left shadow-md shadow-black/40 ${
                  alAire ? 'ring-3 ring-vivo' : 'ring-1 ring-costura hover:ring-2 hover:ring-tenue'
                }`}
              >
                {/* Aquí los incluidos se mueven; los videos no, para no reproducir varios a la vez. */}
                <Escena lineas={[]} fondo={f} animado={!f.archivo} className="aspect-video" />
                <span className={`block py-1.5 pl-2.5 ${f.archivo ? 'pr-11' : 'pr-2.5'}`}>
                  <span className="block truncate text-sm font-semibold">{f.nombre}</span>
                  <span className={`block text-xs ${alAire ? 'text-vivo' : 'text-tenue'}`}>
                    {alAire
                      ? 'En pantalla'
                      : !f.archivo
                        ? 'Incluido'
                        : f.archivo.tipo === 'video'
                          ? 'Video'
                          : 'Imagen'}
                  </span>
                </span>
              </button>
              {f.archivo && (
                <button
                  type="button"
                  aria-label={`Eliminar ${f.nombre}`}
                  title="Eliminar"
                  onClick={() => {
                    setPorEliminar(f);
                    setErrorAlEliminar('');
                    confirmacion.current?.showModal();
                  }}
                  className="absolute right-1.5 bottom-2 rounded-md p-2 text-tenue transition-colors duration-150 hover:bg-relieve hover:text-tinta"
                >
                  <Icono trazo={TRAZOS.eliminar} className="size-4" />
                </button>
              )}
            </li>
          );
        })}
      </ul>

      <p className="flex min-h-11 items-center border-t border-costura bg-panel px-5 text-[0.8125rem] font-medium text-tenue">
        También puedes arrastrar aquí imágenes y videos.
      </p>

      {soltando && (
        <div className="pointer-events-none absolute inset-0 z-10 grid place-content-center border-2 border-dashed border-celeste bg-barra/85 text-xl font-bold">
          Suelta para agregar
        </div>
      )}

      <dialog
        ref={confirmacion}
        aria-labelledby="titulo-eliminar"
        className="ventana-animada m-auto w-full max-w-md rounded-xl border border-relieve bg-lateral p-6 text-tinta shadow-2xl shadow-black/60 backdrop:bg-barra/80"
      >
        <h2 id="titulo-eliminar" className="text-xl font-bold break-words">
          ¿Eliminar “{porEliminar?.nombre}”?
        </h2>
        <div className="mt-2 space-y-2 text-tenue">
          {porEliminar?.id === props.enPantalla && (
            <p className="text-aviso">Está en pantalla: el público verá Cascada en su lugar.</p>
          )}
          {usos > 0 && (
            <p>
              {usos === 1
                ? 'Lo usa 1 canción, que quedará'
                : `Lo usan ${usos} canciones, que quedarán`}{' '}
              sin fondo propio.
            </p>
          )}
          <p>Se borra la copia guardada en el sistema. Tu archivo original no se toca.</p>
          {errorAlEliminar && (
            <p role="alert" className="text-aviso">
              {errorAlEliminar}
            </p>
          )}
        </div>
        <div className="mt-6 flex justify-end gap-3 font-semibold">
          <button
            type="button"
            onClick={() => confirmacion.current?.close()}
            className={botonSecundario}
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={eliminando}
            onClick={() => void eliminar()}
            className={botonDePeligro}
          >
            {eliminando ? 'Eliminando…' : 'Eliminar'}
          </button>
        </div>
      </dialog>
    </main>
  );
}
