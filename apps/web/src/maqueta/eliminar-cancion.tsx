'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { botonDePeligro, botonSecundario } from './estilos';
import { pedir } from './pedir';

/** En cuántas listas está. null si no se pudo averiguar. */
async function contarListas(id: string): Promise<number | null> {
  try {
    const listas = (await (await pedir('/api/listas')).json()) as {
      elementos: { cancionId: string }[];
    }[];
    return listas.filter((l) => l.elementos.some((e) => e.cancionId === id)).length;
  } catch {
    return null;
  }
}

/** Está en el editor y no en el operador: ahí un clic por error sería en pleno evento. */
export function EliminarCancion({ id, titulo }: { id: string; titulo: string }) {
  const router = useRouter();
  const dialogo = useRef<HTMLDialogElement>(null);
  const [listas, setListas] = useState<number | null>(null);
  const [eliminando, setEliminando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const eliminar = async () => {
    setEliminando(true);
    setError(null);
    try {
      await pedir(`/api/canciones/${id}`, { method: 'DELETE' });
      router.push('/operador');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo eliminar');
      setEliminando(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={async () => {
          setError(null);
          setListas(await contarListas(id));
          dialogo.current?.showModal();
        }}
        className={`${botonSecundario} w-full text-sm font-semibold text-aviso`}
      >
        Eliminar canción
      </button>
      <dialog
        ref={dialogo}
        aria-labelledby="titulo-eliminar"
        className="ventana-animada m-auto w-full max-w-md rounded-xl border border-relieve bg-lateral p-6 text-tinta shadow-2xl shadow-black/60 backdrop:bg-barra/80"
      >
        <h2 id="titulo-eliminar" className="text-xl font-bold tracking-tight">
          ¿Eliminar “{titulo}”?
        </h2>
        <p className="mt-2 text-tenue">
          {listas === null
            ? 'También saldrá de las listas donde esté.'
            : listas === 0
              ? 'No está en ninguna lista.'
              : listas === 1
                ? 'También saldrá de la lista donde está.'
                : `También saldrá de las ${listas} listas donde está.`}{' '}
          No se puede deshacer.
        </p>
        {error && (
          <p role="alert" className="mt-2 text-sm text-aviso">
            {error}
          </p>
        )}
        <div className="mt-5 flex justify-end gap-3 font-semibold">
          <button
            type="button"
            autoFocus
            onClick={() => dialogo.current?.close()}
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
    </>
  );
}
