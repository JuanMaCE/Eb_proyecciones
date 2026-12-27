import type { Capitulo } from '../modelo/capitulo';
import type { Referencia } from '../modelo/referencia';

export const SERVICIO_DE_BIBLIAS = Symbol('SERVICIO_DE_BIBLIAS');

export interface CapituloDelServicio extends Capitulo {
  /** Con él se avisa al servicio que el texto se mostró, como exigen sus condiciones. */
  comprobante: string | null;
}

export interface ServicioDeBiblias {
  /** false si falta la clave. */
  readonly configurado: boolean;
  /** Lanza FuenteInaccesible si no responde y CapituloNoDisponible si ya no lo ofrece. */
  pedir(version: string, referencia: Referencia): Promise<CapituloDelServicio>;
  /** No espera ni falla: mostrar el texto no puede depender de este aviso. */
  avisarUso(comprobante: string): void;
}
