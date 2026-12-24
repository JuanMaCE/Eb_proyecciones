import type { Autor } from '../modelo/autor';

export const REPOSITORIO_DE_AUTORES = Symbol('REPOSITORIO_DE_AUTORES');

export interface RepositorioDeAutores {
  /** Ignora mayúsculas y tildes. */
  buscarPorNombre(nombre: string): Promise<Autor | null>;
  buscarPorIds(ids: string[]): Promise<Autor[]>;
  guardar(autor: Autor): Promise<void>;
}
