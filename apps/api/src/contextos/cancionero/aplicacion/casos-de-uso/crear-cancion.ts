import { randomUUID } from 'node:crypto';
import type { CasoDeUso } from '../../../../compartido/aplicacion/caso-de-uso';
import { CancionDuplicada } from '../../dominio/errores';
import { Autor } from '../../dominio/modelo/autor';
import { Cancion } from '../../dominio/modelo/cancion';
import { EnlaceYoutube } from '../../dominio/modelo/enlace-youtube';
import { Letra } from '../../dominio/modelo/letra';
import { Tempo } from '../../dominio/modelo/tempo';
import { Tono } from '../../dominio/modelo/tono';
import type { RepositorioDeAutores } from '../../dominio/puertos/repositorio-de-autores';
import type { RepositorioDeCanciones } from '../../dominio/puertos/repositorio-de-canciones';

export interface CrearCancionEntrada {
  titulo: string;
  autor: string;
  coautores?: string[];
  /** Texto con marcas. */
  letra: string;
  tono?: string;
  tempo?: number;
  youtube?: string;
}

export class CrearCancion implements CasoDeUso<CrearCancionEntrada, { id: string }> {
  constructor(
    private readonly canciones: RepositorioDeCanciones,
    private readonly autores: RepositorioDeAutores,
  ) {}

  async ejecutar(entrada: CrearCancionEntrada): Promise<{ id: string }> {
    const nuevos: Autor[] = [];
    const resolver = async (nombre: string): Promise<Autor> => {
      const candidato = Autor.crear(randomUUID(), nombre);
      const existente = await this.autores.buscarPorNombre(candidato.nombre);
      if (!existente) nuevos.push(candidato);
      return existente ?? candidato;
    };

    const principal = await resolver(entrada.autor);
    const coautores: Autor[] = [];
    for (const nombre of entrada.coautores ?? []) coautores.push(await resolver(nombre));

    const cancion = Cancion.crear(randomUUID(), {
      titulo: entrada.titulo,
      autorPrincipalId: principal.id,
      coautorIds: coautores.map((c) => c.id),
      letra: Letra.desdeTexto(entrada.letra),
      tono: entrada.tono === undefined ? undefined : Tono.crear(entrada.tono),
      tempo: entrada.tempo === undefined ? undefined : Tempo.crear(entrada.tempo),
      youtube: entrada.youtube === undefined ? undefined : EnlaceYoutube.crear(entrada.youtube),
    });

    if (await this.canciones.existe(cancion.datos.titulo, principal.id)) {
      throw new CancionDuplicada(`Ya existe "${cancion.datos.titulo}" de ${principal.nombre}`);
    }

    // Los autores se guardan al final, cuando ya se sabe que la canción es válida.
    for (const autor of nuevos) await this.autores.guardar(autor);
    await this.canciones.guardar(cancion);
    return { id: cancion.id };
  }
}
