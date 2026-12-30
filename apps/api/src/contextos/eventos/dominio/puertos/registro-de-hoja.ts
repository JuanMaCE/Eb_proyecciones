import type { CancionConocida } from '../modelo/plan-de-hoja';

export const REGISTRO_DE_HOJA = Symbol('REGISTRO_DE_HOJA');

export interface RegistroDeHoja {
  canciones(): Promise<CancionConocida[]>;
  /** Por fecha, las canciones que se pusieron desde la hoja: si la lista difiere, la cambió alguien. */
  aplicadas(): Promise<Map<string, string[]>>;
  marcarAplicada(fecha: string, canciones: string[]): Promise<void>;
  /** Nombres de la hoja, simplificados, con la canción que alguien eligió para ellos. */
  nombres(): Promise<Map<string, string>>;
  recordarNombre(nombre: string, cancionId: string): Promise<void>;
}
