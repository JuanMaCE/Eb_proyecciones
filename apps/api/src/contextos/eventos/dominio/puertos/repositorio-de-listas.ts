import type { Fecha } from '../modelo/fecha';
import type { Lista } from '../modelo/lista';

export const REPOSITORIO_DE_LISTAS = Symbol('REPOSITORIO_DE_LISTAS');

export interface RepositorioDeListas {
  /** De la más antigua a la más nueva. */
  listar(): Promise<Lista[]>;
  buscarPorFecha(fecha: Fecha): Promise<Lista | null>;
  /** Falla con `ListaInvalida` si alguna canción no existe. */
  guardar(lista: Lista): Promise<void>;
}
