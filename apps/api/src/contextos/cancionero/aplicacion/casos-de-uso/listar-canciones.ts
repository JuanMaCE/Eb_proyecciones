import type { CasoDeUso } from '../../../../compartido/aplicacion/caso-de-uso';
import type { RepositorioDeAutores } from '../../dominio/puertos/repositorio-de-autores';
import type { RepositorioDeCanciones } from '../../dominio/puertos/repositorio-de-canciones';
import { aDetalle, autoresDe, type CancionDetalle } from '../cancion-detalle';

/** Incluye la letra completa: el operador busca por ella y abre las canciones sin esperar. */
export class ListarCanciones implements CasoDeUso<void, CancionDetalle[]> {
  constructor(
    private readonly canciones: RepositorioDeCanciones,
    private readonly autores: RepositorioDeAutores,
  ) {}

  async ejecutar(): Promise<CancionDetalle[]> {
    const canciones = await this.canciones.listar();
    const ids = [...new Set(canciones.flatMap(autoresDe))];
    const autores = await this.autores.buscarPorIds(ids);
    return canciones.map((c) => aDetalle(c, autores));
  }
}
