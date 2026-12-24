import type { Pantalla } from '../modelo/pantalla';

export const REPOSITORIO_DE_PANTALLA = Symbol('REPOSITORIO_DE_PANTALLA');

export interface RepositorioDePantalla {
  /** null si todavía no se ha proyectado nada. */
  obtener(): Promise<Pantalla | null>;
  guardar(pantalla: Pantalla): Promise<void>;
}
