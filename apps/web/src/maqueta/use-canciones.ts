import { useEffect, useState } from 'react';
import { aCancion, type Cancion, type CancionGuardada, type Diapositiva } from './datos';
import { enviarJson, pedir } from './pedir';

/**
 * Canciones guardadas. Los cambios se ven al instante y después se guardan:
 * en pleno evento, una corrección no puede esperar al servidor.
 */
export function useCanciones() {
  const [canciones, setCanciones] = useState<Cancion[]>([]);
  const [estado, setEstado] = useState<'cargando' | 'lista' | 'sin-cargar'>('cargando');
  const [error, setError] = useState<string | null>(null);

  const cargar = async () => {
    try {
      const filas = (await (await pedir('/api/canciones')).json()) as CancionGuardada[];
      setCanciones(filas.map(aCancion));
      setEstado('lista');
    } catch {
      setEstado('sin-cargar');
    }
  };
  useEffect(() => void cargar(), []);

  const cambiar = async (
    id: string,
    cambio: (c: Cancion) => Cancion,
    ruta: string,
    cuerpo: unknown,
  ) => {
    setCanciones((todas) => todas.map((c) => (c.id === id ? cambio(c) : c)));
    try {
      await enviarJson(`/api/canciones/${id}/${ruta}`, 'PUT', cuerpo);
      setError(null);
    } catch (e) {
      const titulo = canciones.find((c) => c.id === id)?.titulo;
      const motivo = e instanceof Error ? e.message : 'El servidor no responde';
      setError(`El cambio en “${titulo}” se ve aquí, pero no se guardó: ${motivo}`);
    }
  };

  return {
    canciones,
    estado,
    cargar,
    error,
    descartarError: () => setError(null),
    asignarFondo: (id: string, fondo: string | null) =>
      cambiar(id, (c) => ({ ...c, fondo }), 'fondo', { fondo }),
    /** Si la sección se repite, se corrige en todas sus repeticiones. */
    corregir: (id: string, { seccion, indice }: Diapositiva, lineas: string[]) =>
      cambiar(
        id,
        (c) => ({
          ...c,
          diapositivas: c.diapositivas.map((d) =>
            d.seccion === seccion && d.indice === indice ? { ...d, lineas } : d,
          ),
        }),
        'diapositiva',
        { seccion, indice, lineas },
      ),
  };
}
