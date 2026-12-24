import { RaizDeAgregado } from '../../../../compartido/dominio/raiz-de-agregado';
import { FondoInvalido } from '../errores';

export type TipoDeFondo = 'video' | 'imagen';

/** Formatos que el navegador reproduce sin convertir. SVG queda fuera: puede traer código. */
const FORMATOS: Record<string, { tipo: TipoDeFondo; extension: string }> = {
  'video/mp4': { tipo: 'video', extension: 'mp4' },
  'video/webm': { tipo: 'video', extension: 'webm' },
  'image/jpeg': { tipo: 'imagen', extension: 'jpg' },
  'image/png': { tipo: 'imagen', extension: 'png' },
  'image/webp': { tipo: 'imagen', extension: 'webp' },
  'image/avif': { tipo: 'imagen', extension: 'avif' },
  'image/gif': { tipo: 'imagen', extension: 'gif' },
};

const CARPETAS: Record<TipoDeFondo, string> = { video: 'videos', imagen: 'imagenes' };

export interface DatosDeFondo {
  nombre: string;
  tipo: TipoDeFondo;
  /** Relativa a la carpeta de archivos, para poder moverla de lugar o de computadora. */
  ubicacion: string;
}

/** Fondo agregado por la iglesia. Los cuatro incluidos son animaciones de la web, sin archivo. */
export class Fondo extends RaizDeAgregado {
  private constructor(
    id: string,
    readonly datos: Readonly<DatosDeFondo>,
  ) {
    super(id);
  }

  static crear(id: string, { nombre, mime }: { nombre: string; mime: string }): Fondo {
    const limpio = nombre.trim().replace(/\s+/g, ' ');
    if (!limpio) throw new FondoInvalido('El fondo necesita un nombre');
    const formato = Object.hasOwn(FORMATOS, mime) ? FORMATOS[mime] : undefined;
    if (!formato) throw new FondoInvalido('Usa JPG, PNG, WebP, AVIF, GIF, MP4 o WebM');

    const { tipo, extension } = formato;
    // El nombre hace reconocible el archivo; el trozo de id evita que dos se pisen.
    const archivo = `${paraArchivo(limpio)}-${id.slice(0, 8)}.${extension}`;
    return new Fondo(id, { nombre: limpio, tipo, ubicacion: `${CARPETAS[tipo]}/${archivo}` });
  }

  static reconstruir(id: string, datos: DatosDeFondo): Fondo {
    return new Fondo(id, datos);
  }

  get miniatura(): string {
    return `miniaturas/${this.id}.jpg`;
  }
}

const paraArchivo = (nombre: string): string =>
  nombre
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 60)
    .replace(/^-|-$/g, '') || 'fondo';
