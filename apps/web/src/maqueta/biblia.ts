import ejemplo from './biblia-de-ejemplo.json';
import { simplificar } from './simplificar';

export type GrupoDeLibros =
  | 'pentateuco'
  | 'historicos'
  | 'poeticos'
  | 'profeticos'
  | 'evangelios'
  | 'hechos'
  | 'cartas'
  | 'apocalipsis';

export interface Libro {
  codigo: string;
  abreviatura: string;
  nombre: string;
  grupo: GrupoDeLibros;
  /** Cuántos versículos tiene cada capítulo. */
  versiculos: number[];
}

export interface Version {
  id: string;
  sigla: string;
  nombre: string;
  licencia: string;
}

export interface DiapositivaBiblica {
  versiculo: number;
  /** Un versículo largo ocupa varias diapositivas, desde 0. */
  parte: number;
  lineas: string[];
}

export const LIBROS = ejemplo.libros as Libro[];

export const VERSIONES: Version[] = [
  {
    id: 'rv1909',
    sigla: 'RV1909',
    nombre: 'Reina-Valera 1909',
    licencia: 'Reina-Valera 1909. Dominio público.',
  },
  {
    id: 'vbl',
    sigla: 'VBL',
    nombre: 'Versión Biblia Libre',
    licencia: 'Versión Biblia Libre © 2025 Jonathan Gallagher. Licencia CC BY-SA 4.0.',
  },
];

/** Un color por grupo, para ubicar el libro sin leer. El coral queda para lo que está en pantalla. */
export const COLORES: Record<GrupoDeLibros, string> = {
  pentateuco: '#74481f',
  historicos: '#a3580a',
  poeticos: '#9c2436',
  profeticos: '#6d2f7c',
  evangelios: '#2f4fb0',
  hechos: '#0a6c87',
  cartas: '#0f6a4c',
  apocalipsis: '#56720f',
};

const LETRAS_POR_LINEA = 38;
const LETRAS_POR_DIAPOSITIVA = 190;

/** Corta en el espacio más cercano a la mitad pedida, prefiriendo donde hay una pausa. */
function cortar(texto: string, partes: number): string[] {
  if (partes <= 1) return [texto];
  const ideal = texto.length / partes;
  let mejor = -1;
  let menorCosto = Number.POSITIVE_INFINITY;
  for (let i = texto.indexOf(' '); i !== -1; i = texto.indexOf(' ', i + 1)) {
    const pausa = /[.;:,?!”»]$/.test(texto.slice(0, i)) ? 0 : ideal * 0.25;
    const costo = Math.abs(i - ideal) + pausa;
    if (costo < menorCosto) [mejor, menorCosto] = [i, costo];
  }
  if (mejor === -1) return [texto];
  return [texto.slice(0, mejor), ...cortar(texto.slice(mejor + 1), partes - 1)];
}

/** Reparte en líneas de largo parecido: una última línea con una sola palabra se lee mal. */
function enLineas(texto: string): string[] {
  const cantidad = Math.ceil(texto.length / LETRAS_POR_LINEA);
  for (let ancho = Math.ceil(texto.length / cantidad); ; ancho++) {
    const lineas: string[] = [];
    for (const palabra of texto.split(' ')) {
      const ultima = lineas.at(-1);
      if (ultima !== undefined && ultima.length + 1 + palabra.length <= ancho) {
        lineas[lineas.length - 1] = `${ultima} ${palabra}`;
      } else lineas.push(palabra);
    }
    if (lineas.length <= cantidad) return lineas;
  }
}

export const partirVersiculo = (texto: string): string[][] =>
  cortar(texto, Math.ceil(texto.length / LETRAS_POR_DIAPOSITIVA)).map(enLineas);

/** Solo Génesis 1, Salmos 23 y Juan 3 traen su texto real; el resto es de relleno. */
function textoDe(version: Version, libro: Libro, capitulo: number): string[] {
  const textos = ejemplo.textos as Record<string, Record<string, string[]>>;
  return (
    textos[version.id]?.[`${libro.codigo} ${capitulo}`] ??
    Array.from(
      { length: libro.versiculos[capitulo - 1] ?? 0 },
      (_, i) => `Texto de ejemplo de ${libro.nombre} ${capitulo}:${i + 1}.`,
    )
  );
}

/** El capítulo como diapositivas: una por versículo, o varias si es largo. */
export const diapositivasDe = (
  version: Version,
  libro: Libro,
  capitulo: number,
): DiapositivaBiblica[] =>
  textoDe(version, libro, capitulo).flatMap((texto, i) =>
    partirVersiculo(texto).map((lineas, parte) => ({
      versiculo: i + 1,
      parte,
      lineas,
    })),
  );

export interface Pasaje {
  libro: Libro;
  capitulo: number;
  versiculo?: number;
}

/** Maqueta: lo más reciente primero. Se reemplaza cuando los versículos se proyecten. */
export const HISTORIAL_DE_EJEMPLO: Required<Pasaje>[] = (
  [
    ['JOH', 3, 16],
    ['PSA', 23, 1],
    ['1CO', 13, 4],
    ['GEN', 1, 1],
    ['ZEC', 3, 1],
    ['PHI', 4, 13],
    ['ROM', 8, 28],
  ] as const
).flatMap(([codigo, capitulo, versiculo]) => {
  const libro = LIBROS.find((l) => l.codigo === codigo);
  return libro ? [{ libro, capitulo, versiculo }] : [];
});

/** Otras formas comunes de abreviar. */
const ALIAS: Record<string, string> = { mc: 'MAR', hb: 'HEB', st: 'JAM', slm: 'PSA', apc: 'REV' };

const corto = (texto: string): string => simplificar(texto).replaceAll(' ', '');

/** Libros que empiezan así, por nombre o abreviatura: "ju", "1co", "jn". */
export function buscarLibros(texto: string): Libro[] {
  const buscado = corto(texto);
  if (!buscado) return [];
  const directo = (l: Libro) =>
    [l.nombre, l.abreviatura].some((n) => corto(n).startsWith(buscado));
  // "corintios" encuentra las dos cartas aunque falte el número; van después de los directos.
  const sinNumero = (l: Libro) =>
    !directo(l) && corto(l.nombre).replace(/^\d/, '').startsWith(buscado);
  return [...LIBROS.filter(directo), ...LIBROS.filter(sinNumero)];
}

/** El libro del que ya no hay duda: el único que coincide, o el nombre completo ("juan"). */
export function libroSeguro(texto: string): Libro | null {
  const hallados = buscarLibros(texto);
  const exacto = hallados.find((l) => corto(l.nombre) === corto(texto));
  return exacto ?? (hallados.length === 1 ? (hallados[0] ?? null) : null);
}

/** Entiende "jn 3 16", "1co13:4", "salmos 23" o "genesis". */
export function interpretarPasaje(texto: string): Pasaje | null {
  const partes = /^(\d?) ?([a-z ]+?) ?(\d+)?(?: (\d+))?$/.exec(simplificar(texto));
  if (!partes) return null;
  const buscado = `${partes[1]}${partes[2]}`.replaceAll(' ', '');
  const libro =
    LIBROS.find((l) => corto(l.abreviatura) === buscado) ??
    LIBROS.find((l) => l.codigo === ALIAS[buscado]) ??
    LIBROS.find((l) => corto(l.nombre).startsWith(buscado));
  const capitulo = Number(partes[3] ?? 1);
  const versiculo = partes[4] ? Number(partes[4]) : undefined;
  const ultimo = libro?.versiculos[capitulo - 1];
  if (!libro || !ultimo || versiculo === 0 || (versiculo ?? 1) > ultimo) return null;
  return { libro, capitulo, versiculo };
}
