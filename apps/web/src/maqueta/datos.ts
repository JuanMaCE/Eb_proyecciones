import cancionGuardada from './cancion.json';

/** Datos fijos para ver el diseño. Se reemplazan al conectar la API. */
export const cancion = cancionGuardada;

export interface Diapositiva {
  seccion: string;
  lineas: string[];
}

export interface CancionDeMaqueta {
  titulo: string;
  autor: string;
  tono: string;
  tempo: number;
  /** Id del fondo que se pone solo al proyectar la canción. */
  fondo?: string;
  diapositivas: Diapositiva[];
}

const real: CancionDeMaqueta = {
  titulo: cancion.titulo,
  autor: [cancion.autor, ...cancion.coautores].join(' con '),
  tono: cancion.tono,
  tempo: cancion.tempo,
  diapositivas: cancion.letra.orden.flatMap((nombre) =>
    (cancion.letra.secciones.find((s) => s.nombre === nombre)?.diapositivas ?? []).map(
      (lineas) => ({ seccion: nombre, lineas }),
    ),
  ),
};

const ejemplo = (n: number): CancionDeMaqueta => ({
  titulo: `Canción de ejemplo ${n}`,
  autor: 'Autor de ejemplo',
  tono: ['G', 'Bm', 'D', 'A', 'E'][n % 5] ?? 'C',
  tempo: 68 + n * 4,
  fondo: { 3: 'aurora', 7: 'atardecer' }[n],
  diapositivas: ['Estrofa 1', 'Estrofa 1', 'Coro', 'Coro', 'Coro 2', 'Puente', 'Final'].map(
    (seccion, i) => ({ seccion, lineas: [`Letra de ejemplo ${n}`, `Diapositiva ${i + 1}`] }),
  ),
});

export const canciones = [real, ...Array.from({ length: 14 }, (_, i) => ejemplo(i + 1))];

/** Fecha fija de la maqueta. */
export const HOY = '2026-12-24';

/** Listas por fecha: posiciones en `canciones`, en el orden en que se cantan. */
export const listasIniciales: Record<string, number[]> = {
  '2026-12-20': [5, 2, 0, 9],
  [HOY]: [0, 3, 7],
};
