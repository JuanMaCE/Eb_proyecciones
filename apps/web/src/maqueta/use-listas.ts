import { useEffect, useRef, useState } from 'react';
import { enviarJson, pedir } from './pedir';

interface ListaGuardada {
  fecha: string;
  elementos: { tipo: 'cancion'; cancionId: string }[];
}

/** Listas por fecha: ids de canciones en el orden en que se cantan. */
export function useListas() {
  const [listas, setListas] = useState<Record<string, string[]>>({});
  const [estado, setEstado] = useState<'cargando' | 'lista' | 'sin-cargar'>('cargando');
  const [error, setError] = useState<string | null>(null);
  const cola = useRef(Promise.resolve());

  const cargar = async () => {
    try {
      const filas = (await (await pedir('/api/listas')).json()) as ListaGuardada[];
      setListas(
        Object.fromEntries(filas.map((l) => [l.fecha, l.elementos.map((e) => e.cancionId)])),
      );
      setEstado('lista');
    } catch {
      setEstado('sin-cargar');
    }
  };
  useEffect(() => void cargar(), []);

  const guardar = (fecha: string, canciones: string[]) => {
    // Sin conocer la lista guardada, un cambio la reemplazaría por una incompleta.
    if (estado !== 'lista') return;
    setListas((l) => ({ ...l, [fecha]: canciones }));
    // De uno en uno: si dos cambios seguidos llegaran al revés, quedaría guardado el viejo.
    cola.current = cola.current.then(async () => {
      try {
        const elementos = canciones.map((cancionId) => ({ tipo: 'cancion', cancionId }));
        await enviarJson(`/api/listas/${fecha}`, 'PUT', { elementos });
        setError(null);
      } catch (e) {
        const motivo = e instanceof Error ? e.message : 'El servidor no responde';
        setError(`La lista se ve aquí, pero no se guardó: ${motivo}`);
      }
    });
  };

  return { listas, estado, cargar, guardar, error, descartarError: () => setError(null) };
}
