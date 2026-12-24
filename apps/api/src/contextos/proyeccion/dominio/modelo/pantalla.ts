import { RaizDeAgregado } from '../../../../compartido/dominio/raiz-de-agregado';
import { PantallaInvalida } from '../errores';

/**
 * De dónde salió el texto, para que el operador pueda continuar desde ahí.
 * El tipo deja lugar para otros contenidos, como versículos.
 */
export interface Origen {
  tipo: 'cancion';
  cancionId: string;
  /** Posición en la canción con las repeticiones desplegadas, desde 0. */
  diapositiva: number;
}

export interface Contenido {
  origen: Origen;
  /** Copia del texto: editar o borrar la canción no cambia lo que ve el público. */
  lineas: string[];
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

function validar(estado: EstadoDePantalla): Readonly<EstadoDePantalla> {
  const { contenido, fondoId } = estado;
  if (!/^[a-z0-9-]+$/.test(fondoId)) throw new PantallaInvalida('El fondo elegido no es válido');
  if (contenido) {
    if (!contenido.lineas.some((l) => l.trim())) {
      throw new PantallaInvalida('No hay texto para proyectar');
    }
    const { diapositiva } = contenido.origen;
    if (!Number.isInteger(diapositiva) || diapositiva < 0) {
      throw new PantallaInvalida('La diapositiva no es válida');
    }
  }
  return Object.freeze(structuredClone(estado));
}
