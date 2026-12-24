import type { Pantalla } from '../modelo/pantalla';

export const TRANSMISOR_DE_PANTALLA = Symbol('TRANSMISOR_DE_PANTALLA');

/** Lleva cada cambio a los proyectores conectados. */
export interface TransmisorDePantalla {
  transmitir(pantalla: Pantalla): void;
  contarProyectores(): number;
}
