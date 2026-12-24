import { RaizDeAgregado } from '../../../../compartido/dominio/raiz-de-agregado';
import { DatoInvalido } from '../errores';
import type { EnlaceYoutube } from './enlace-youtube';
import type { Letra } from './letra';
import type { Tempo } from './tempo';
import type { Tono } from './tono';

export interface DatosDeCancion {
  titulo: string;
  autorPrincipalId: string;
  coautorIds: string[];
  letra: Letra;
  tono?: Tono;
  tempo?: Tempo;
  youtube?: EnlaceYoutube;
}

export class Cancion extends RaizDeAgregado {
  private constructor(
    id: string,
    readonly datos: Readonly<DatosDeCancion>,
  ) {
    super(id);
  }

  static crear(id: string, datos: DatosDeCancion): Cancion {
    const titulo = datos.titulo.trim().replace(/\s+/g, ' ');
    if (!titulo) throw new DatoInvalido('La canción necesita un título');

    const autores = [datos.autorPrincipalId, ...datos.coautorIds];
    if (new Set(autores).size !== autores.length) {
      throw new DatoInvalido('Un autor no puede aparecer dos veces en la misma canción');
    }
    return new Cancion(id, { ...datos, titulo });
  }
}
