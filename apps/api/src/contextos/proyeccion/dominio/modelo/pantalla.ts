import { RaizDeAgregado } from '../../../../compartido/dominio/raiz-de-agregado';
import { PantallaInvalida } from '../errores';

export interface OrigenDeCancion {
  tipo: 'cancion';
  cancionId: string;
  /** Posición en la canción con las repeticiones desplegadas, desde 0. */
  diapositiva: number;
}

export interface OrigenDeVersiculo {
  tipo: 'versiculo';
  version: string;
  libro: string;
  capitulo: number;
  versiculo: number;
  /** Un versículo largo ocupa varias diapositivas, desde 0. */
  parte: number;
}

/** De dónde salió el texto, para que el operador pueda continuar desde ahí. */
export type Origen = OrigenDeCancion | OrigenDeVersiculo;

/** Lo que va en pequeño junto a un versículo. */
export interface Pie {
  cita: string;
  /** Derechos de autor de la versión. */
  aviso: string;
}

export interface Contenido {
  origen: Origen;
  /** Copia del texto: editar o borrar la canción no cambia lo que ve el público. */
  lineas: string[];
  pie?: Pie;
}

export interface EstadoDePantalla {
  contenido: Contenido | null;
  /** El fondo es de otro contexto: aquí solo se conoce su id. */
  fondoId: string;
  negro: boolean;
  sinLetra: boolean;
  logo: boolean;
}

/** Lo que ve el público. Hay una sola, aunque se muestre en varios proyectores. */
export class Pantalla extends RaizDeAgregado {
  private constructor(private actual: Readonly<EstadoDePantalla>) {
    super('principal');
  }

  static encender(estado: EstadoDePantalla): Pantalla {
    return new Pantalla(validar(estado));
  }

  get estado(): Readonly<EstadoDePantalla> {
    return this.actual;
  }

  cambiar(estado: EstadoDePantalla): void {
    this.actual = validar(estado);
  }
}

const esPosicion = (n: number, minimo: number): boolean => Number.isInteger(n) && n >= minimo;

function validar(estado: EstadoDePantalla): Readonly<EstadoDePantalla> {
  const { contenido, fondoId } = estado;
  if (!/^[a-z0-9-]+$/.test(fondoId)) throw new PantallaInvalida('El fondo elegido no es válido');
  if (contenido) {
    if (!contenido.lineas.some((l) => l.trim())) {
      throw new PantallaInvalida('No hay texto para proyectar');
    }
    const { origen, pie } = contenido;
    if (!esPosicion(origen.tipo === 'cancion' ? origen.diapositiva : origen.parte, 0)) {
      throw new PantallaInvalida('La diapositiva no es válida');
    }
    if (origen.tipo === 'versiculo') {
      if (!esPosicion(origen.capitulo, 1) || !esPosicion(origen.versiculo, 1)) {
        throw new PantallaInvalida('El versículo no es válido');
      }
      // Las licencias exigen mostrar de dónde es el texto.
      if (!pie?.cita.trim() || !pie.aviso.trim()) {
        throw new PantallaInvalida('Falta la cita o el aviso de derechos del versículo');
      }
    }
  }
  return Object.freeze(structuredClone(estado));
}
