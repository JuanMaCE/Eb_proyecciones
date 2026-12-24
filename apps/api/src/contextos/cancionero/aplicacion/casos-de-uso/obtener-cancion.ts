import type { CasoDeUso } from '../../../../compartido/aplicacion/caso-de-uso';
import type { RepositorioDeAutores } from '../../dominio/puertos/repositorio-de-autores';
import type { RepositorioDeCanciones } from '../../dominio/puertos/repositorio-de-canciones';
import { aDetalle, autoresDe, type CancionDetalle } from '../cancion-detalle';

export class ObtenerCancion implements CasoDeUso<string, CancionDetalle | null> {
  constructor(
    private readonly canciones: RepositorioDeCanciones,
    private readonly autores: RepositorioDeAutores,
  ) {}

  async ejecutar(id: string): Promise<CancionDetalle | null> {
    const cancion = await this.canciones.buscarPorId(id);
    if (!cancion) return null;
    return aDetalle(cancion, await this.autores.buscarPorIds(autoresDe(cancion)));
  }
}
