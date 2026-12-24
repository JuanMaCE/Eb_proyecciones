import { useEffect, useState } from 'react';
import { type Fondo, fondosIncluidos, prepararFondo } from './fondos';
import { pedir } from './pedir';

interface FondoGuardado {
  id: string;
  nombre: string;
  tipo: 'imagen' | 'video';
}

const aFondo = ({ id, nombre, tipo }: FondoGuardado): Fondo => ({
  id,
  nombre,
  archivo: { tipo, url: `/api/fondos/${id}/archivo`, miniatura: `/api/fondos/${id}/miniatura` },
});

/** Los cuatro incluidos y los que están guardados en la carpeta de archivos. */
export function useFondos() {
  const [guardados, setGuardados] = useState<Fondo[]>([]);
  const [sinCargar, setSinCargar] = useState(false);

  const cargar = async () => {
    try {
      const filas = (await (await pedir('/api/fondos')).json()) as FondoGuardado[];
      setGuardados(filas.map(aFondo));
      setSinCargar(false);
    } catch {
      setSinCargar(true);
    }
  };
  useEffect(() => void cargar(), []);

  return {
    fondos: [...fondosIncluidos, ...guardados],
    sinCargar,
    cargar,
    agregar: async (archivo: File) => {
      const { nombre, miniatura } = await prepararFondo(archivo);
      const cuerpo = new FormData();
      cuerpo.set('nombre', nombre);
      cuerpo.set('archivo', archivo);
      cuerpo.set('miniatura', miniatura, 'miniatura.jpg');
      const respuesta = await pedir('/api/fondos', { method: 'POST', body: cuerpo });
      const nuevo = aFondo((await respuesta.json()) as FondoGuardado);
      setGuardados((g) => [...g, nuevo]);
    },
    eliminar: async (id: string) => {
      await pedir(`/api/fondos/${id}`, { method: 'DELETE' });
      setGuardados((g) => g.filter((f) => f.id !== id));
    },
  };
}
