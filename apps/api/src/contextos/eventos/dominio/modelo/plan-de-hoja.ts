import { normalizar } from '../../../../compartido/dominio/normalizar';
import { Fecha } from './fecha';

/** Una canción como la escribieron en la hoja. */
export interface Anotada {
  nombre: string;
  interprete: string;
}

export interface PlanDeHoja {
  /** Canciones por fecha, en el orden de la hoja. */
  fechas: Map<string, Anotada[]>;
  /** Textos en la columna de fechas que no se entendieron. */
  ilegibles: string[];
}

export interface CancionConocida {
  id: string;
  titulo: string;
  autores: string[];
}

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const DIA_MS = 86_400_000;

/** Solo letras y números: "Ya no soy esclavo " es igual a "Ya No Soy Esclavo". */
export const simplificarNombre = (texto: string): string =>
  normalizar(texto)
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

/** Entiende "3 enero", "10-ene", "Domingo 3 de enero" y "3/1/2027". */
function leerFecha(texto: string, anio: number | null, hoy: Fecha): string | null {
  const limpio = simplificarNombre(texto);
  const conMes = /(?:^| )(\d{1,2})(?: de)? ([a-z]{3})[a-z]*(?: (?:de )?(\d{4}))?$/.exec(limpio);
  const conNumeros = /^(\d{1,2}) (\d{1,2})(?: (\d{4}))?$/.exec(limpio);
  const partes = conMes ?? conNumeros;
  if (!partes) return null;
  const mes = conMes
    ? MESES.indexOf(partes[2] === 'set' ? 'sep' : (partes[2] ?? '')) + 1
    : Number(partes[2]);
  const dos = (n: number) => String(n).padStart(2, '0');
  const en = (a: number): string | null => {
    try {
      return Fecha.crear(`${a}-${dos(mes)}-${dos(Number(partes[1]))}`).valor;
    } catch {
      return null;
    }
  };
  const escrito = partes[3] ? Number(partes[3]) : anio;
  if (escrito) return en(escrito);
  // Sin año, la más cercana: en diciembre, "3 enero" es del año que viene.
  const este = Number(hoy.valor.slice(0, 4));
  const lejania = (f: string) => Math.abs(Date.parse(f) - Date.parse(hoy.valor)) / DIA_MS;
  return (
    [este - 1, este, este + 1]
      .flatMap((a) => en(a) ?? [])
      .sort((a, b) => lejania(a) - lejania(b))[0] ?? null
  );
}

/** Lee las pestañas con columnas FECHA y LISTADO DE CANTOS; ignora las demás. */
export function leerPlan(pestanas: string[][][], hoy: Fecha): PlanDeHoja {
  const plan: PlanDeHoja = { fechas: new Map(), ilegibles: [] };
  for (const filas of pestanas) {
    const columna = (fila: string[] | undefined, inicio: RegExp) =>
      fila?.findIndex((c) => inicio.test(simplificarNombre(c))) ?? -1;
    const encabezado = filas.findIndex(
      (f) => columna(f, /^fecha/) !== -1 && columna(f, /\b(cantos|canciones)\b/) !== -1,
    );
    if (encabezado === -1) continue;
    const titulos = filas[encabezado];
    const [cFecha, cCanto, cInterprete] = [
      columna(titulos, /^fecha/),
      columna(titulos, /\b(cantos|canciones)\b/),
      columna(titulos, /^interprete/),
    ];
    // El título dice el año; el que las celdas guardan por dentro puede ser el de otra copia.
    const anio = /\b20\d\d\b/.exec(filas.slice(0, encabezado).flat().join(' '))?.[0];

    let anotadas: Anotada[] | null = null;
    for (const fila of filas.slice(encabezado + 1)) {
      const texto = fila[cFecha]?.trim();
      if (texto) {
        const fecha = leerFecha(texto, anio ? Number(anio) : null, hoy);
        if (!fecha) plan.ilegibles.push(texto);
        // Sin fecha clara, sus canciones no deben caer en la anterior. Si se repite, vale la primera.
        anotadas = fecha && !plan.fechas.has(fecha) ? [] : null;
        if (fecha && anotadas) plan.fechas.set(fecha, anotadas);
      }
      const nombre = fila[cCanto]?.trim();
      if (nombre && simplificarNombre(nombre)) {
        anotadas?.push({ nombre, interprete: fila[cInterprete]?.trim() ?? '' });
      }
    }
  }
  return plan;
}

/** Una sola cuando no hay duda; varias si alguien debe elegir; ninguna si no está guardada. */
export function buscarCancion(
  { nombre, interprete }: Anotada,
  canciones: CancionConocida[],
): { segura: CancionConocida | null; opciones: CancionConocida[] } {
  const buscado = simplificarNombre(nombre);
  const quien = ` ${simplificarNombre(interprete)} `;
  const elegir = (halladas: CancionConocida[]) => {
    const delInterprete = halladas.filter((c) =>
      c.autores.some((a) => quien.includes(` ${simplificarNombre(a)} `)),
    );
    const segura = halladas.length === 1 ? halladas[0] : null;
    return {
      segura: segura ?? (delInterprete.length === 1 ? (delInterprete[0] ?? null) : null),
      opciones: halladas,
    };
  };
  const iguales = canciones.filter((c) => simplificarNombre(c.titulo) === buscado);
  if (iguales.length > 0) return elegir(iguales);
  // "Ya no soy esclavo" por "Ya No Soy Esclavo del Temor".
  const incompletas = canciones.filter((c) =>
    simplificarNombre(c.titulo).startsWith(`${buscado} `),
  );
  if (incompletas.length > 0) return elegir(incompletas);
  // Al revés no es seguro: "Gracias Señor" no es "Gracias". Solo se sugiere.
  return {
    segura: null,
    opciones: canciones.filter((c) => buscado.startsWith(`${simplificarNombre(c.titulo)} `)),
  };
}
