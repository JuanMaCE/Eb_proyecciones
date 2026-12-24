/** Algo que ya ocurrió en el dominio. Se nombra en pasado: `CancionCreada`. */
export abstract class EventoDeDominio {
  abstract readonly nombre: string;
  readonly ocurridoEn = new Date();

  protected constructor(readonly agregadoId: string) {}
}
