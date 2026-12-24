import { RaizDeAgregado } from '../../../../compartido/dominio/raiz-de-agregado';
import { ListaInvalida } from '../errores';
import type { Fecha } from './fecha';

/**
 * Algo que se proyecta en el evento. El tipo deja lugar para otros contenidos,
 * como versículos; la canción es de otro contexto y solo se conoce su id.
 */
export interface Elemento {
  tipo: 'cancion';
  cancionId: string;
}

/** Lo que se proyecta en una fecha, en orden. Hay una sola lista por fecha. */
export class Lista extends RaizDeAgregado {
  private constructor(
    id: string,
    readonly fecha: Fecha,
    private actuales: readonly Elemento[],
  ) {
    super(id);
  }

  static crear(id: string, fecha: Fecha, elementos: Elemento[] = []): Lista {
    return new Lista(id, fecha, validar(elementos));
  }

  get elementos(): readonly Elemento[] {
    return this.actuales;
  }

  /** Agregar, quitar y reordenar son lo mismo: la lista queda exactamente así. */
  reemplazarElementos(elementos: Elemento[]): void {
    this.actuales = validar(elementos);
  }
}

function validar(elementos: Elemento[]): readonly Elemento[] {
  if (new Set(elementos.map((e) => e.cancionId)).size !== elementos.length) {
    throw new ListaInvalida('Una canción no puede aparecer dos veces en la misma lista');
  }
  return Object.freeze(elementos.map((e) => ({ ...e })));
}
