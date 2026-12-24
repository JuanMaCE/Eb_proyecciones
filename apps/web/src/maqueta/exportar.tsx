'use client';

import { type RefObject, useState } from 'react';
import { botonPrincipal, botonSecundario } from './estilos';
import { type Cancion, fechaDeHoy } from './datos';
import { enviarJson } from './pedir';

async function descargar(ids: string[]): Promise<void> {
  const respuesta = await enviarJson('/api/canciones/exportar', 'POST', { ids }, 60_000);
  // Con sangría, para que se pueda leer y corregir a mano.
  const texto = JSON.stringify(await respuesta.json(), null, 2);
  const url = URL.createObjectURL(new Blob([texto], { type: 'application/json' }));
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = `canciones-${fechaDeHoy()}.json`;
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function DialogoExportar({
  ref,
  canciones,
}: {
  ref: RefObject<HTMLDialogElement | null>;
  canciones: Cancion[];
}) {
  const [quitadas, setQuitadas] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [exportando, setExportando] = useState(false);
  const total = canciones.length;
  const elegidas = canciones.filter((c) => !quitadas.includes(c.id)).map((c) => c.id);
  const cantidad = elegidas.length;

  const exportar = async () => {
    setExportando(true);
    setError(null);
    try {
      await descargar(elegidas);
      ref.current?.close();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo exportar');
    }
    setExportando(false);
  };

  const alternar = (id: string) =>
    setQuitadas((q) => (q.includes(id) ? q.filter((i) => i !== id) : [...q, id]));

  return (
    <dialog
      ref={ref}
      aria-labelledby="titulo-exportar"
      className="ventana-animada m-auto w-full max-w-lg rounded-xl border border-relieve bg-lateral shadow-2xl shadow-black/60 text-tinta backdrop:bg-barra/80"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void exportar();
        }}
        className="flex max-h-[80dvh] flex-col"
      >
        <div className="p-6 pb-4">
          <h2 id="titulo-exportar" className="text-xl font-bold tracking-tight">
            Exportar canciones
          </h2>
          <p className="mt-1 text-tenue">
            Se guardan en un archivo JSON con su letra, autores, tonos, tempo y enlace de YouTube.
          </p>
        </div>

        <label className="flex cursor-pointer items-center gap-3 border-y border-relieve bg-panel px-6 py-3 font-semibold has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-tinta">
          <input
            type="checkbox"
            className="size-5 accent-zafiro outline-none"
            checked={total > 0 && cantidad === total}
            ref={(casilla) => {
              if (casilla) casilla.indeterminate = cantidad > 0 && cantidad < total;
            }}
            onChange={(e) => setQuitadas(e.target.checked ? [] : canciones.map((c) => c.id))}
          />
          Todas las canciones
          <span className="ml-auto font-medium text-tenue">
            {cantidad} de {total}
          </span>
        </label>

        <ul className="min-h-0 flex-1 overflow-y-auto px-3 py-2">
          {canciones.map((c) => (
            <li key={c.id}>
              <label className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-1.5 hover:bg-relieve/60 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-tinta">
                <input
                  type="checkbox"
                  className="size-5 shrink-0 accent-zafiro outline-none"
                  checked={!quitadas.includes(c.id)}
                  onChange={() => alternar(c.id)}
                />
                <span className="min-w-0">
                  <span className="block truncate font-medium">{c.titulo}</span>
                  <span className="block truncate text-sm text-tenue">{c.autor}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>

        <div className="flex items-center justify-end gap-3 border-t border-relieve p-5 font-semibold">
          {error && (
            <p role="alert" className="mr-auto text-sm font-medium text-aviso">
              {error}
            </p>
          )}
          {/* No es de envío: así Enter exporta en lugar de cancelar. */}
          <button type="button" onClick={() => ref.current?.close()} className={botonSecundario}>
            Cancelar
          </button>
          <button type="submit" disabled={cantidad === 0 || exportando} className={botonPrincipal}>
            {cantidad === 1 ? 'Exportar 1 canción' : `Exportar ${cantidad} canciones`}
          </button>
        </div>
      </form>
    </dialog>
  );
}
