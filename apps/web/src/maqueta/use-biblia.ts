import { useState } from 'react';
import { type DiapositivaBiblica, diapositivasDe, type Libro, LIBROS, VERSIONES } from './biblia';

/** Maqueta: datos fijos y nada se envía al proyector. Se reemplaza al construir la API. */
export function useBiblia() {
  const [version, setVersion] = useState(VERSIONES[0]);
  const [libro, setLibro] = useState<Libro | undefined>(LIBROS[0]);
  const [capitulo, setCapitulo] = useState(1);
  const [elegida, setElegida] = useState<number | null>(null);
  /** Tecla que abrió el buscador, o null si está cerrado. */
  const [buscando, setBuscando] = useState<string | null>(null);
  const diapositivas: DiapositivaBiblica[] =
    version && libro ? diapositivasDe(version, libro, capitulo) : [];

  return {
    version,
    libro,
    capitulo,
    diapositivas,
    elegida: elegida === null ? null : (diapositivas[elegida] ?? null),
    elegir: setElegida,
    buscando,
    buscar: setBuscando,
    /** Pasa al versículo anterior o siguiente sin salir del capítulo. */
    mover: (paso: number) =>
      setElegida((i) =>
        i === null ? null : Math.min(Math.max(i + paso, 0), diapositivas.length - 1),
      ),
    cambiarVersion: (nueva: (typeof VERSIONES)[number]) => {
      // Otra versión puede repartir el texto en otras diapositivas.
      setElegida(null);
      setVersion(nueva);
    },
    abrir: (nuevo: Libro, numero: number, versiculo?: number) => {
      setLibro(nuevo);
      setCapitulo(numero);
      const indice =
        version && versiculo
          ? diapositivasDe(version, nuevo, numero).findIndex((d) => d.versiculo === versiculo)
          : -1;
      setElegida(indice === -1 ? null : indice);
    },
  };
}
