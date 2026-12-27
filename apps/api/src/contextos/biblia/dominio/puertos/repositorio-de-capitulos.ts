import type { Referencia } from '../modelo/referencia';
import type { CapituloDelServicio } from './servicio-de-biblias';

export const REPOSITORIO_DE_CAPITULOS = Symbol('REPOSITORIO_DE_CAPITULOS');

export interface CapituloGuardado extends CapituloDelServicio {
  obtenidoEn: Date;
}

/** Copias temporales de lo que se pidió por internet. */
export interface RepositorioDeCapitulos {
  buscar(version: string, referencia: Referencia): Promise<CapituloGuardado | null>;
  guardar(version: string, referencia: Referencia, capitulo: CapituloGuardado): Promise<void>;
  eliminar(version: string, referencia: Referencia): Promise<void>;
  eliminarAnterioresA(fecha: Date): Promise<void>;
}
