import { normalizar } from '../../../../compartido/dominio/normalizar';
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

export interface UbicacionDeDiapositiva {
  seccion: string;
  /** Posición dentro de la sección, desde 0. */
  indice: number;
}

/** Un bloque más largo se reparte en varias diapositivas. */
const MAXIMO_DE_LINEAS = 2;

const MARCA = /^\[(.+)\]$/;

/**
 * Letra escrita como texto con marcas: `[Coro]` abre una sección, una línea en blanco
 * separa diapositivas y una marca sin texto repite una sección anterior.
 */
export class Letra extends ObjetoDeValor<ContenidoDeLetra> {
  static desdeTexto(texto: string): Letra {
    const secciones = new Map<string, Seccion>();
    const orden: string[] = [];

    for (const { nombre, diapositivas } of separarBloques(texto)) {
      const existente = secciones.get(normalizar(nombre));

      if (!existente) {
        if (diapositivas.length === 0) {
          throw new LetraInvalida(`[${nombre}] no tiene texto ni aparece antes en la canción`);
        }
        secciones.set(normalizar(nombre), { nombre, diapositivas });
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

  /** Cambia una diapositiva. Si la sección se repite, el cambio vale para todas sus repeticiones. */
  corregirDiapositiva({ seccion, indice }: UbicacionDeDiapositiva, lineas: string[]): Letra {
    const nuevas = lineas.map((l) => l.trim()).filter(Boolean);
    if (nuevas.length === 0 || nuevas.length > MAXIMO_DE_LINEAS) {
      throw new LetraInvalida(`Una diapositiva lleva entre 1 y ${MAXIMO_DE_LINEAS} líneas`);
    }
    const marca = nuevas.find((l) => MARCA.test(l));
    if (marca) throw new LetraInvalida(`"${marca}" es una marca de sección, no letra`);

    const contenido = this.contenido;
    const diapositivas = contenido.secciones.find((s) => s.nombre === seccion)?.diapositivas;
    if (!diapositivas?.[indice]) {
      throw new LetraInvalida(`[${seccion}] no tiene la diapositiva ${indice + 1}`);
    }
    diapositivas[indice] = nuevas;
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
