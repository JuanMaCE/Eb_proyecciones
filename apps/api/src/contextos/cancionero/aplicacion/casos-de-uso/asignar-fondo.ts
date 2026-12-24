import type { CasoDeUso } from '../../../../compartido/aplicacion/caso-de-uso';
import type { RepositorioDeCanciones } from '../../dominio/puertos/repositorio-de-canciones';

export interface AsignarFondoEntrada {
  id: string;
  /** Sin fondo, la canción usa el que esté en pantalla. */
  fondo?: string;
}

/** Devuelve false si la canción no existe. */
export class AsignarFondo implements CasoDeUso<AsignarFondoEntrada, boolean> {
  constructor(private readonly canciones: RepositorioDeCanciones) {}

  async ejecutar({ id, fondo }: AsignarFondoEntrada): Promise<boolean> {
    const cancion = await this.canciones.buscarPorId(id);
    if (!cancion) return false;
    cancion.asignarFondo(fondo);
    await this.canciones.guardar(cancion);
    return true;
  }
}
