import { useEffect, useRef, useState } from 'react';
import { fechaDeHoy } from './datos';
import { enviarJson, pedir } from './pedir';

interface ListaGuardada {
  fecha: string;
  elementos: { tipo: 'cancion'; cancionId: string }[];
}

const CADA_MS = 60_000;

/** Lo que el operador debe saber de la hoja de cálculo que arma las listas. */
export interface EstadoDeHoja {
  fechas: {
    fecha: string;
    /** Se cambió en el operador: la hoja ya no la toca. */
    manual: boolean;
    pendientes: {
      nombre: string;
      opciones: { id: string; titulo: string; autores: string[] }[];
    }[];
  }[];
  ilegibles: string[];
  error: string | null;
}

/** Listas por fecha: ids de canciones en el orden en que se cantan. */
export function useListas() {
  const [listas, setListas] = useState<Record<string, string[]>>({});
  const [estado, setEstado] = useState<'cargando' | 'lista' | 'sin-cargar'>('cargando');
  const [error, setError] = useState<string | null>(null);
  const [hoja, setHoja] = useState<EstadoDeHoja>({ fechas: [], ilegibles: [], error: null });
  const cola = useRef(Promise.resolve());
  /** Fechas con cambios que el servidor todavía no confirma. */
  const sinConfirmar = useRef<string[]>([]);

  const cargar = async () => {
    try {
      const filas = (await (await pedir('/api/listas')).json()) as ListaGuardada[];
      const leidas = Object.fromEntries(
        filas.map((l) => [l.fecha, l.elementos.map((e) => e.cancionId)]),
      );
      // Lo que se está cambiando aquí es más nuevo que lo leído.
      const propias = [...sinConfirmar.current];
      setListas((l) => ({
        ...leidas,
        ...Object.fromEntries(propias.map((f) => [f, l[f] ?? []])),
      }));
      setEstado('lista');
    } catch {
      setEstado('sin-cargar');
    }
  };

  const sincronizar = async () => {
    try {
      const respuesta = await enviarJson('/api/listas/hoja', 'POST', { hoy: fechaDeHoy() }, 25_000);
      const { actualizada, fechas, ilegibles } = (await respuesta.json()) as EstadoDeHoja & {
        actualizada: boolean;
      };
      setHoja({ fechas, ilegibles, error: null });
      if (actualizada) await cargar();
    } catch (e) {
      const motivo = e instanceof Error && e.name === 'Error' ? e.message : null;
      setHoja((h) => ({ ...h, error: motivo ?? 'No se pudo leer la hoja de cálculo' }));
    }
  };

  useEffect(() => {
    let espera: ReturnType<typeof setTimeout>;
    let cerrado = false;
    const repetir = async () => {
      await sincronizar();
      if (!cerrado) espera = setTimeout(() => void repetir(), CADA_MS);
    };
    // Primero lo guardado: la hoja puede tardar o no haber internet.
    void cargar().then(() => {
      if (!cerrado) void repetir();
    });
    return () => {
      cerrado = true;
      clearTimeout(espera);
    };
  }, []);

  const guardar = (fecha: string, canciones: string[]) => {
    // Sin conocer la lista guardada, un cambio la reemplazaría por una incompleta.
    if (estado !== 'lista') return;
    setListas((l) => ({ ...l, [fecha]: canciones }));
    sinConfirmar.current.push(fecha);
    // De uno en uno: si dos cambios seguidos llegaran al revés, quedaría guardado el viejo.
    cola.current = cola.current.then(async () => {
      try {
        const elementos = canciones.map((cancionId) => ({ tipo: 'cancion', cancionId }));
        await enviarJson(`/api/listas/${fecha}`, 'PUT', { elementos });
        setError(null);
      } catch (e) {
        const motivo = e instanceof Error ? e.message : 'El servidor no responde';
        setError(`La lista se ve aquí, pero no se guardó: ${motivo}`);
      } finally {
        sinConfirmar.current.splice(sinConfirmar.current.indexOf(fecha), 1);
      }
    });
  };

  const elegirNombre = async (nombre: string, cancionId: string) => {
    try {
      await enviarJson('/api/listas/hoja/nombres', 'PUT', { nombre, cancionId });
      await sincronizar();
    } catch (e) {
      const motivo = e instanceof Error ? e.message : 'El servidor no responde';
      setError(`No se pudo elegir la canción: ${motivo}`);
    }
  };
  /** Vacía, la lista vuelve a armarse desde la hoja. */
  const volverALaHoja = async (fecha: string) => {
    guardar(fecha, []);
    await cola.current;
    await sincronizar();
  };

  return { hoja, elegirNombre, volverALaHoja, listas, estado, cargar, guardar, error, descartarError: () => setError(null) };
}
