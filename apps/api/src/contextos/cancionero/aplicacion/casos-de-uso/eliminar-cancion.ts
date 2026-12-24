import type { CasoDeUso } from '../../../../compartido/aplicacion/caso-de-uso';
import type { RepositorioDeCanciones } from '../../dominio/puertos/repositorio-de-canciones';

/** También sale de las listas donde estaba. Devuelve false si la canción no existe. */
export class EliminarCancion implements CasoDeUso<string, boolean> {
  constructor(private readonly canciones: RepositorioDeCanciones) {}

  async ejecutar(id: string): Promise<boolean> {
    if (!(await this.canciones.buscarPorId(id))) return false;
    await this.canciones.eliminar(id);
    return true;
  }
}
