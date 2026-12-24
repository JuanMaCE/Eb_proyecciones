import { randomUUID } from 'node:crypto';
import { Autor } from '../dominio/modelo/autor';
import type { DatosDeCancion } from '../dominio/modelo/cancion';
import { EnlaceYoutube } from '../dominio/modelo/enlace-youtube';
import { Letra } from '../dominio/modelo/letra';
import { Tempo } from '../dominio/modelo/tempo';
import { Tonalidades } from '../dominio/modelo/tonalidades';
import { Tono } from '../dominio/modelo/tono';
import type { RepositorioDeAutores } from '../dominio/puertos/repositorio-de-autores';

/** Lo que se escribe en el formulario, igual al crear que al editar. */
export interface DatosEscritos {
  titulo: string;
  autor: string;
  coautores?: string[];
  /** Texto con marcas. */
  letra: string;
  /** En el orden en que suenan. */
  tonos?: string[];
  tonoMujer?: string;
  tonoHombre?: string;
  tempo?: number;
  youtube?: string;
  fondo?: string;
}

export interface DatosPreparados {
  datos: DatosDeCancion;
  principal: Autor;
  /** Autores que aún no existen. Se guardan solo cuando ya se sabe que la canción es válida. */
  nuevos: Autor[];
}

/** Traduce lo escrito al lenguaje del dominio, reutilizando los autores que ya existen. */
export async function prepararDatos(
  escritos: DatosEscritos,
  autores: RepositorioDeAutores,
): Promise<DatosPreparados> {
  const nuevos: Autor[] = [];
  const resolver = async (nombre: string): Promise<Autor> => {
    const candidato = Autor.crear(randomUUID(), nombre);
    const existente =
      nuevos.find((n) => n.seLlamaIgualQue(candidato)) ??
      (await autores.buscarPorNombre(candidato.nombre));
    if (!existente) nuevos.push(candidato);
    return existente ?? candidato;
  };

  const principal = await resolver(escritos.autor);
  const coautores: Autor[] = [];
  for (const nombre of escritos.coautores ?? []) coautores.push(await resolver(nombre));

  const { titulo, letra, tonos, tonoMujer, tonoHombre, tempo, youtube, fondo } = escritos;
  return {
    datos: {
      titulo,
      autorPrincipalId: principal.id,
      coautorIds: coautores.map((c) => c.id),
      letra: Letra.desdeTexto(letra),
      tonos: Tonalidades.crear(tonos ?? []),
      tonoMujer: tonoMujer === undefined ? undefined : Tono.crear(tonoMujer),
      tonoHombre: tonoHombre === undefined ? undefined : Tono.crear(tonoHombre),
      tempo: tempo === undefined ? undefined : Tempo.crear(tempo),
      youtube: youtube === undefined ? undefined : EnlaceYoutube.crear(youtube),
      fondoId: fondo,
    },
    principal,
    nuevos,
  };
}
