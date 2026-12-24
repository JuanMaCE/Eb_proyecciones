import { ObjetoDeValor } from '../../../../compartido/dominio/objeto-de-valor';
import { LetraInvalida } from '../errores';

export interface Seccion {
  nombre: string;
  /** Una diapositiva es una lista de líneas. */
  diapositivas: string[][];
}

export interface ContenidoDeLetra {
  secciones: Seccion[];
  orden: string[];
}

/** Un bloque más largo se reparte en varias diapositivas. */
const MAXIMO_DE_LINEAS = 2;

const MARCA = /^\[(.+)\]$/;

const clave = (nombre: string): string =>
  nombre.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/**
 * Letra escrita como texto con marcas: `[Coro]` abre una sección, una línea en blanco
 * separa diapositivas y una marca sin texto repite una sección anterior.
 */
export class Letra extends ObjetoDeValor<ContenidoDeLetra> {
  static desdeTexto(texto: string): Letra {
    const secciones = new Map<string, Seccion>();
    const orden: string[] = [];

    for (const { nombre, diapositivas } of separarBloques(texto)) {
      const existente = secciones.get(clave(nombre));

      if (!existente) {
        if (diapositivas.length === 0) {
          throw new LetraInvalida(`[${nombre}] no tiene texto ni aparece antes en la canción`);
        }
        secciones.set(clave(nombre), { nombre, diapositivas });
      } else if (
        diapositivas.length > 0 &&
        JSON.stringify(diapositivas) !== JSON.stringify(existente.diapositivas)
      ) {
        throw new LetraInvalida(
          `[${nombre}] aparece dos veces con letra distinta; usa otro nombre, como [${nombre} 2]`,
        );
      }
      orden.push(existente?.nombre ?? nombre);
    }

    if (orden.length === 0) throw new LetraInvalida('La letra está vacía');
    return new Letra({ secciones: [...secciones.values()], orden });
  }

  /** Para reconstruir lo ya validado y guardado. */
  static reconstituir(contenido: ContenidoDeLetra): Letra {
    return new Letra(contenido);
  }

  get contenido(): ContenidoDeLetra {
    return structuredClone(this.props);
  }

  aTexto(): string {
    const escritas = new Set<string>();
    return this.props.orden
      .map((nombre) => {
        const seccion = this.props.secciones.find((s) => s.nombre === nombre);
        if (!seccion || escritas.has(nombre)) return `[${nombre}]`;
        escritas.add(nombre);
        return `[${nombre}]\n${seccion.diapositivas.map((d) => d.join('\n')).join('\n\n')}`;
      })
      .join('\n\n');
  }
}

function separarBloques(texto: string): Seccion[] {
  const bloques: Seccion[] = [];
  let nuevaDiapositiva = true;

  for (const linea of texto.split(/\r?\n/).map((l) => l.trim())) {
    const marca = MARCA.exec(linea)?.[1]?.trim().replace(/\s+/g, ' ');
    if (marca) {
      bloques.push({ nombre: marca, diapositivas: [] });
      nuevaDiapositiva = true;
    } else if (linea === '') {
      nuevaDiapositiva = true;
    } else {
      const bloque = bloques.at(-1);
      if (!bloque) {
        throw new LetraInvalida(`Falta una marca como [Estrofa 1] antes de "${linea}"`);
      }
      const llena = bloque.diapositivas.at(-1)?.length === MAXIMO_DE_LINEAS;
      if (nuevaDiapositiva || llena) bloque.diapositivas.push([]);
      bloque.diapositivas.at(-1)?.push(linea);
      nuevaDiapositiva = false;
    }
  }
  return bloques;
}
