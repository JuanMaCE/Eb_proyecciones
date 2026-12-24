import { Entidad } from './entidad';
import type { EventoDeDominio } from './evento-de-dominio';

/** Única puerta de entrada al agregado: protege sus invariantes y registra sus eventos. */
export abstract class RaizDeAgregado<Id extends string = string> extends Entidad<Id> {
  private eventos: EventoDeDominio[] = [];

  protected registrar(evento: EventoDeDominio): void {
    this.eventos.push(evento);
  }

  /** Entrega los eventos pendientes y los vacía. Se llama después de persistir. */
  extraerEventos(): EventoDeDominio[] {
    const pendientes = this.eventos;
    this.eventos = [];
    return pendientes;
  }
}
