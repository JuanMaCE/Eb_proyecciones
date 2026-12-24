import type { Fondo } from '../modelo/fondo';

export const REPOSITORIO_DE_FONDOS = Symbol('REPOSITORIO_DE_FONDOS');

export interface RepositorioDeFondos {
  /** Del más antiguo al más nuevo. */
  listar(): Promise<Fondo[]>;
  buscarPorId(id: string): Promise<Fondo | null>;
  agregar(fondo: Fondo): Promise<void>;
  eliminar(id: string): Promise<void>;
}
