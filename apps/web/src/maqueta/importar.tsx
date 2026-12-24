'use client';

import { useRef, useState } from 'react';
import { botonPrincipal, botonSecundario } from './estilos';
import { Icono, TRAZOS } from './iconos';
import { enviarJson } from './pedir';

interface Resultado {
  creadas: number;
  repetidas: string[];
  rechazadas: { titulo: string; motivo: string }[];
}

async function importar(archivo: File): Promise<Resultado> {
  let contenido: unknown;
  try {
    contenido = JSON.parse(await archivo.text());
  } catch {
    throw new Error('El archivo no es una exportación de canciones válida');
  }
  const respuesta = await enviarJson('/api/canciones/importar', 'POST', contenido, 120_000);
  return (await respuesta.json()) as Resultado;
}

/** Botón que abre el archivo exportado y una ventana que cuenta qué pasó con cada canción. */
export function BotonImportar({ alTerminar }: { alTerminar: () => void }) {
  const selector = useRef<HTMLInputElement>(null);
  const dialogo = useRef<HTMLDialogElement>(null);
  const [ocupado, setOcupado] = useState(false);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [error, setError] = useState<string | null>(null);

  const cargar = async (archivo: File) => {
    setOcupado(true);
    setResultado(null);
    setError(null);
    try {
      setResultado(await importar(archivo));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo importar');
    }
    // También tras un error: pudo cortarse después de guardar algunas.
    alTerminar();
    setOcupado(false);
    dialogo.current?.showModal();
  };

  return (
    <>
      <input
        ref={selector}
        type="file"
        accept=".json,application/json"
        aria-label="Archivo de canciones"
        className="hidden"
        onChange={(e) => {
          const archivo = e.target.files?.[0];
          // Vaciarlo permite elegir otra vez el mismo archivo.
          e.target.value = '';
          if (archivo) void cargar(archivo);
        }}
      />
      <button
        type="button"
        disabled={ocupado}
        onClick={() => selector.current?.click()}
        className={`${botonSecundario} flex items-center gap-2`}
      >
        <Icono trazo={TRAZOS.importar} className="size-4" />
        {ocupado ? 'Importando…' : 'Importar canciones'}
      </button>
      <dialog
        ref={dialogo}
        aria-labelledby="titulo-importar"
        className="ventana-animada m-auto w-full max-w-md rounded-xl border border-relieve bg-lateral p-6 text-tinta shadow-2xl shadow-black/60 backdrop:bg-barra/80"
      >
        <form method="dialog">
          <h2 id="titulo-importar" className="text-xl font-bold tracking-tight">
            {error
              ? 'No se pudo importar'
              : resultado?.creadas === 1
                ? 'Se agregó 1 canción'
                : `Se agregaron ${resultado?.creadas ?? 0} canciones`}
          </h2>
          <div className="mt-3 max-h-[50dvh] space-y-4 overflow-y-auto text-sm font-normal">
            {error && <p className="text-aviso">{error}</p>}
            {!!resultado?.repetidas.length && (
              <div>
                <p className="font-semibold">
                  Ya existían y no se cambiaron ({resultado.repetidas.length})
                </p>
                <ul className="mt-1 text-tenue">
                  {resultado.repetidas.map((titulo, i) => (
                    <li key={i}>{titulo}</li>
                  ))}
                </ul>
              </div>
            )}
            {!!resultado?.rechazadas.length && (
              <div>
                <p className="font-semibold text-aviso">
                  No se agregaron ({resultado.rechazadas.length})
                </p>
                <ul className="mt-1 space-y-1 text-tenue">
                  {resultado.rechazadas.map(({ titulo, motivo }, i) => (
                    <li key={i}>
                      <span className="text-tinta">{titulo || 'Sin título'}</span>: {motivo}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="mt-5 flex justify-end font-semibold">
            <button type="submit" className={botonPrincipal}>
              Listo
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
