import type { Autor } from '../dominio/modelo/autor';
import type { Cancion } from '../dominio/modelo/cancion';
import type { ContenidoDeLetra } from '../dominio/modelo/letra';

export interface CancionDetalle {
  id: string;
  titulo: string;
  autor: string;
  coautores: string[];
  tonos: string[];
  tonoMujer: string | null;
  tonoHombre: string | null;
  tempo: number | null;
  youtube: string | null;
  fondo: string | null;
  letra: ContenidoDeLetra;
  /** La misma letra como texto con marcas, para editarla. */
  letraTexto: string;
}

export const autoresDe = ({ datos }: Cancion): string[] => [
  datos.autorPrincipalId,
  ...datos.coautorIds,
];

export function aDetalle(cancion: Cancion, autores: Autor[]): CancionDetalle {
  const {
    titulo,
    autorPrincipalId,
    coautorIds,
    letra,
    tonos,
    tonoMujer,
    tonoHombre,
    tempo,
    youtube,
    fondoId,
  } = cancion.datos;
  const nombreDe = (id: string) => autores.find((a) => a.id === id)?.nombre ?? '';

  return {
    id: cancion.id,
    titulo,
    autor: nombreDe(autorPrincipalId),
    coautores: coautorIds.map(nombreDe),
    tonos: tonos.valores,
    tonoMujer: tonoMujer?.valor ?? null,
    tonoHombre: tonoHombre?.valor ?? null,
    tempo: tempo?.bpm ?? null,
    youtube: youtube?.url ?? null,
    fondo: fondoId ?? null,
    letra: letra.contenido,
    letraTexto: letra.aTexto(),
  };
}
