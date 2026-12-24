import { normalizar } from '../../../../compartido/dominio/normalizar';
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

  /** Dos autores no pueden llamarse igual, aunque cambien mayúsculas o tildes. */
  seLlamaIgualQue(otro: Autor): boolean {
    return normalizar(this.nombre) === normalizar(otro.nombre);
  }
}
