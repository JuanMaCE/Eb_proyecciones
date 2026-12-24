import type { Cancion } from '../modelo/cancion';

export const REPOSITORIO_DE_CANCIONES = Symbol('REPOSITORIO_DE_CANCIONES');

export interface RepositorioDeCanciones {
  buscarPorId(id: string): Promise<Cancion | null>;
  /** El título ignora mayúsculas y tildes. */
  existe(titulo: string, autorPrincipalId: string): Promise<boolean>;
  guardar(cancion: Cancion): Promise<void>;
}
