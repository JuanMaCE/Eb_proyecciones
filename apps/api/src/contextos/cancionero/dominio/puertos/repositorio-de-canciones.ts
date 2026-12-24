import type { Cancion } from '../modelo/cancion';

export const REPOSITORIO_DE_CANCIONES = Symbol('REPOSITORIO_DE_CANCIONES');

export interface RepositorioDeCanciones {
  /** Por orden alfabético del título. */
  listar(): Promise<Cancion[]>;
  buscarPorId(id: string): Promise<Cancion | null>;
  /** Si otra canción tiene el mismo autor principal y título, sin mirar mayúsculas ni tildes. */
  existeOtraIgual(cancion: Cancion): Promise<boolean>;
  guardar(cancion: Cancion): Promise<void>;
  eliminar(id: string): Promise<void>;
}
