import type { CasoDeUso } from '../../../../compartido/aplicacion/caso-de-uso';
import type { ContenidoDeLetra } from '../../dominio/modelo/letra';
import type { RepositorioDeAutores } from '../../dominio/puertos/repositorio-de-autores';
import type { RepositorioDeCanciones } from '../../dominio/puertos/repositorio-de-canciones';

export interface CancionDetalle {
  id: string;
  titulo: string;
  autor: string;
  coautores: string[];
  tono: string | null;
  tempo: number | null;
  youtube: string | null;
  letra: ContenidoDeLetra;
  /** La misma letra como texto con marcas, para editarla. */
  letraTexto: string;
}

export class ObtenerCancion implements CasoDeUso<string, CancionDetalle | null> {
  constructor(
    private readonly canciones: RepositorioDeCanciones,
    private readonly autores: RepositorioDeAutores,
  ) {}

  async ejecutar(id: string): Promise<CancionDetalle | null> {
    const cancion = await this.canciones.buscarPorId(id);
    if (!cancion) return null;

    const { titulo, autorPrincipalId, coautorIds, letra, tono, tempo, youtube } = cancion.datos;
    const autores = await this.autores.buscarPorIds([autorPrincipalId, ...coautorIds]);
    const nombreDe = (autorId: string) => autores.find((a) => a.id === autorId)?.nombre ?? '';

    return {
      id: cancion.id,
      titulo,
      autor: nombreDe(autorPrincipalId),
      coautores: coautorIds.map(nombreDe),
      tono: tono?.valor ?? null,
      tempo: tempo?.bpm ?? null,
      youtube: youtube?.url ?? null,
      letra: letra.contenido,
      letraTexto: letra.aTexto(),
    };
  }
}
