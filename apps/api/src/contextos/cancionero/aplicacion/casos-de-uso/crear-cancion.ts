import { randomUUID } from 'node:crypto';
import type { CasoDeUso } from '../../../../compartido/aplicacion/caso-de-uso';
import { CancionDuplicada } from '../../dominio/errores';
import { Cancion } from '../../dominio/modelo/cancion';
import type { RepositorioDeAutores } from '../../dominio/puertos/repositorio-de-autores';
import type { RepositorioDeCanciones } from '../../dominio/puertos/repositorio-de-canciones';
import { type DatosEscritos, prepararDatos } from '../preparar-datos';

export class CrearCancion implements CasoDeUso<DatosEscritos, { id: string }> {
  constructor(
    private readonly canciones: RepositorioDeCanciones,
    private readonly autores: RepositorioDeAutores,
  ) {}

  async ejecutar(entrada: DatosEscritos): Promise<{ id: string }> {
    const { datos, principal, nuevos } = await prepararDatos(entrada, this.autores);
    const cancion = Cancion.crear(randomUUID(), datos);
    if (await this.canciones.existeOtraIgual(cancion)) {
      throw new CancionDuplicada(`Ya existe "${cancion.datos.titulo}" de ${principal.nombre}`);
    }

    for (const autor of nuevos) await this.autores.guardar(autor);
    await this.canciones.guardar(cancion);
    return { id: cancion.id };
  }
}
