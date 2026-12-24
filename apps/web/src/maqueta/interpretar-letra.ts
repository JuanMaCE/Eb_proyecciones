export interface DiapositivaDeTexto {
  lineas: string[];
  /** Líneas del texto (desde 0) que ocupa, para seguir al cursor. */
  desde: number;
  hasta: number;
}

export interface BloqueDeTexto {
  nombre: string;
  linea: number;
  diapositivas: DiapositivaDeTexto[];
}

const MARCA = /^\[(.+)\]$/;
const clave = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export const esMarca = (linea: string): boolean => MARCA.test(linea.trim());

/** Vista previa aproximada: quien interpreta y valida de verdad es el dominio, en la API. */
export function interpretarLetra(texto: string): {
  bloques: BloqueDeTexto[];
  error: string | null;
} {
  const bloques: BloqueDeTexto[] = [];
  let error: string | null = null;
  let nueva = true;

  texto.split('\n').forEach((cruda, n) => {
    const linea = cruda.trim();
    const nombre = MARCA.exec(linea)?.[1]?.trim();
    const bloque = bloques.at(-1);
    if (nombre) {
      bloques.push({ nombre, linea: n, diapositivas: [] });
      nueva = true;
    } else if (!linea) nueva = true;
    else if (!bloque) error ??= 'Agrega una sección, como Estrofa, antes de la primera línea.';
    else {
      const ultima = bloque.diapositivas.at(-1);
      if (nueva || !ultima || ultima.lineas.length === 2) {
        bloque.diapositivas.push({ lineas: [linea], desde: n, hasta: n });
      } else {
        ultima.lineas.push(linea);
        ultima.hasta = n;
      }
      nueva = false;
    }
  });

  const vistos = new Map<string, string>();
  for (const { nombre, diapositivas } of bloques) {
    const letra = diapositivas.map((d) => d.lineas.join('\n')).join('\n\n');
    const anterior = vistos.get(clave(nombre));
    if (anterior === undefined) {
      if (letra) vistos.set(clave(nombre), letra);
      else error ??= `Escribe la letra de ${nombre}.`;
    } else if (letra && letra !== anterior) {
      error ??= `${nombre} aparece dos veces con letra distinta. Cambia una a "${nombre} 2".`;
    }
  }
  return { bloques, error };
}

/** Primer nombre libre: Estrofa 1, Estrofa 2... pero Coro, Coro 2... */
export function nombreLibre(tipo: string, usados: string[]): string {
  const ocupados = new Set(usados.map(clave));
  for (let n = 1; ; n++) {
    const nombre = n === 1 && tipo !== 'Estrofa' ? tipo : `${tipo} ${n}`;
    if (!ocupados.has(clave(nombre))) return nombre;
  }
}
