import type { CasoDeUso } from '../../../../compartido/aplicacion/caso-de-uso';
import type { UbicacionDeDiapositiva } from '../../dominio/modelo/letra';
import type { RepositorioDeCanciones } from '../../dominio/puertos/repositorio-de-canciones';

export interface CorregirDiapositivaEntrada extends UbicacionDeDiapositiva {
  id: string;
  lineas: string[];
}

/** Devuelve false si la canción no existe. */
export class CorregirDiapositiva implements CasoDeUso<CorregirDiapositivaEntrada, boolean> {
  constructor(private readonly canciones: RepositorioDeCanciones) {}

  async ejecutar({ id, lineas, ...ubicacion }: CorregirDiapositivaEntrada): Promise<boolean> {
    const cancion = await this.canciones.buscarPorId(id);
    if (!cancion) return false;
    cancion.corregirDiapositiva(ubicacion, lineas);
    await this.canciones.guardar(cancion);
    return true;
  }
}
