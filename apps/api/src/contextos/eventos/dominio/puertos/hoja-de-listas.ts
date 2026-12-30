export const HOJA_DE_LISTAS = Symbol('HOJA_DE_LISTAS');

/** La hoja de cálculo donde se planean los cantos. */
export interface HojaDeListas {
  readonly configurada: boolean;
  /** Cada pestaña como filas de celdas. Falla con `HojaInaccesible`. */
  leer(): Promise<string[][][]>;
}
