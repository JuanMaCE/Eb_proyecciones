import type { EventoDeDominio } from '../dominio/evento-de-dominio';

export const BUS_DE_EVENTOS = Symbol('BUS_DE_EVENTOS');

/** Puerto de salida para comunicar contextos sin acoplarlos. */
export interface BusDeEventos {
  publicar(eventos: EventoDeDominio[]): Promise<void>;
}
