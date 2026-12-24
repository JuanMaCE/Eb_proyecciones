import type { CasoDeUso } from '../../../../compartido/aplicacion/caso-de-uso';
import { CancionDuplicada } from '../../dominio/errores';
import type { RepositorioDeAutores } from '../../dominio/puertos/repositorio-de-autores';
import type { RepositorioDeCanciones } from '../../dominio/puertos/repositorio-de-canciones';
import { type DatosEscritos, prepararDatos } from '../preparar-datos';

export interface EditarCancionEntrada extends DatosEscritos {
  id: string;
}

/** Devuelve false si la canción no existe. */
export class EditarCancion implements CasoDeUso<EditarCancionEntrada, boolean> {
  constructor(
    private readonly canciones: RepositorioDeCanciones,
    private readonly autores: RepositorioDeAutores,
  ) {}

  async ejecutar({ id, ...escritos }: EditarCancionEntrada): Promise<boolean> {
    const cancion = await this.canciones.buscarPorId(id);
    if (!cancion) return false;

    const { datos, principal, nuevos } = await prepararDatos(escritos, this.autores);
    cancion.editar(datos);
    if (await this.canciones.existeOtraIgual(cancion)) {
      throw new CancionDuplicada(`Ya existe "${cancion.datos.titulo}" de ${principal.nombre}`);
    }

    for (const autor of nuevos) await this.autores.guardar(autor);
    await this.canciones.guardar(cancion);
    return true;
  }
}
