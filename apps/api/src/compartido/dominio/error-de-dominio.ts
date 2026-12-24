/** Regla de negocio incumplida. Los adaptadores HTTP y WebSocket la traducen a su protocolo. */
export abstract class ErrorDeDominio extends Error {
  abstract readonly codigo: string;

  constructor(mensaje: string) {
    super(mensaje);
    this.name = new.target.name;
  }
}
