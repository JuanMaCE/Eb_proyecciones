export interface Diapositiva {
  seccion: string;
  /** Posición dentro de su sección, desde 0. */
  indice: number;
  lineas: string[];
}

/** Como la entrega la API. */
export interface CancionGuardada {
  id: string;
  titulo: string;
  autor: string;
  coautores: string[];
  /** Hasta tres, en el orden en que suenan. */
  tonos: string[];
  /** Tono según quién dirige. */
  tonoMujer: string | null;
  tonoHombre: string | null;
  tempo: number | null;
  youtube: string | null;
  fondo: string | null;
  letra: { secciones: { nombre: string; diapositivas: string[][] }[]; orden: string[] };
  letraTexto: string;
}

/** Como la usa el operador: con las repeticiones ya desplegadas en diapositivas. */
export interface Cancion {
  id: string;
  titulo: string;
  autor: string;
  /** Hasta tres, en el orden en que suenan. */
  tonos: string[];
  /** Tono según quién dirige. */
  tonoMujer: string | null;
  tonoHombre: string | null;
  tempo: number | null;
  /** Id del fondo que se pone solo al proyectar la canción. */
  fondo: string | null;
  diapositivas: Diapositiva[];
}

export const aCancion = (c: CancionGuardada): Cancion => ({
  id: c.id,
  titulo: c.titulo,
  autor: [c.autor, ...c.coautores].join(' con '),
  tonos: c.tonos,
  tonoMujer: c.tonoMujer,
  tonoHombre: c.tonoHombre,
  tempo: c.tempo,
  fondo: c.fondo,
  diapositivas: c.letra.orden.flatMap((seccion) =>
    (c.letra.secciones.find((s) => s.nombre === seccion)?.diapositivas ?? []).map(
      (lineas, indice) => ({ seccion, indice, lineas }),
    ),
  ),
});

export const textoDeTonos = (tonos: string[]): string => tonos.join(' / ');

/** Fecha de esta computadora, como 2026-12-24. */
export function fechaDeHoy(): string {
  const d = new Date();
  const dos = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
}
