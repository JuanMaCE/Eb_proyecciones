import { RaizDeAgregado } from '../../../../compartido/dominio/raiz-de-agregado';
import { DatoInvalido } from '../errores';

/** Artista cuya versión se toca, o invitado en ella. */
export class Autor extends RaizDeAgregado {
  private constructor(
    id: string,
    readonly nombre: string,
  ) {
    super(id);
  }

  static crear(id: string, nombre: string): Autor {
    const limpio = nombre.trim().replace(/\s+/g, ' ');
    if (!limpio) throw new DatoInvalido('El autor necesita un nombre');
    return new Autor(id, limpio);
  }
}
