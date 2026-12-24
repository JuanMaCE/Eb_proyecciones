import type { CasoDeUso } from '../../../../compartido/aplicacion/caso-de-uso';
import { ErrorDeDominio } from '../../../../compartido/dominio/error-de-dominio';
import { CancionDuplicada } from '../../dominio/errores';
import type { CancionExportada } from '../archivo-de-canciones';
import type { CrearCancion } from './crear-cancion';

export interface ResultadoDeImportar {
  creadas: number;
  /** Títulos que ya existían: se conserva la canción guardada. */
  repetidas: string[];
  rechazadas: { titulo: string; motivo: string }[];
}

/** Una canción con problemas no impide cargar las demás, y repetir la carga no duplica nada. */
export class ImportarCanciones implements CasoDeUso<CancionExportada[], ResultadoDeImportar> {
  constructor(private readonly crearCancion: CrearCancion) {}

  async ejecutar(canciones: CancionExportada[]): Promise<ResultadoDeImportar> {
    const resultado: ResultadoDeImportar = { creadas: 0, repetidas: [], rechazadas: [] };
    for (const cancion of canciones) {
      try {
        await this.crearCancion.ejecutar(cancion);
        resultado.creadas++;
      } catch (error) {
        if (error instanceof CancionDuplicada) resultado.repetidas.push(cancion.titulo);
        else if (error instanceof ErrorDeDominio) {
          resultado.rechazadas.push({ titulo: cancion.titulo, motivo: error.message });
        } else throw error;
      }
    }
    return resultado;
  }
}
