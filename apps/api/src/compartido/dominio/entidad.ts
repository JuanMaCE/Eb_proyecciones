/** Tiene identidad: dos entidades son la misma si comparten tipo e id. */
export abstract class Entidad<Id extends string = string> {
  protected constructor(readonly id: Id) {}

  esIgualA(otra: Entidad<Id>): boolean {
    return this.constructor === otra.constructor && this.id === otra.id;
  }
}
