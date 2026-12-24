import type { CasoDeUso } from '../../../../compartido/aplicacion/caso-de-uso';
import type { RepositorioDeAutores } from '../../dominio/puertos/repositorio-de-autores';
import type { RepositorioDeCanciones } from '../../dominio/puertos/repositorio-de-canciones';
import type { ArchivoDeCanciones } from '../archivo-de-canciones';
import { aDetalle, autoresDe } from '../cancion-detalle';

/** Recibe los ids elegidos; los que ya no existan se ignoran. */
export class ExportarCanciones implements CasoDeUso<string[], ArchivoDeCanciones> {
  constructor(
    private readonly canciones: RepositorioDeCanciones,
    private readonly autores: RepositorioDeAutores,
  ) {}

  async ejecutar(ids: string[]): Promise<ArchivoDeCanciones> {
    const elegidas = new Set(ids);
    const canciones = (await this.canciones.listar()).filter((c) => elegidas.has(c.id));
    const autores = await this.autores.buscarPorIds([...new Set(canciones.flatMap(autoresDe))]);
    return {
      formato: 'eb-canciones',
      version: 1,
      canciones: canciones.map((c) => {
        const d = aDetalle(c, autores);
        return {
          titulo: d.titulo,
          autor: d.autor,
          coautores: d.coautores,
          tonos: d.tonos,
          tonoMujer: d.tonoMujer ?? undefined,
          tonoHombre: d.tonoHombre ?? undefined,
          tempo: d.tempo ?? undefined,
          youtube: d.youtube ?? undefined,
          letra: d.letraTexto,
        };
      }),
    };
  }
}
