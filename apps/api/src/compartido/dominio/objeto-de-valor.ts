import { isDeepStrictEqual } from 'node:util';

/** Inmutable y sin identidad: dos objetos de valor son iguales si lo es su contenido. */
export abstract class ObjetoDeValor<Props extends object> {
  protected readonly props: Readonly<Props>;

  protected constructor(props: Props) {
    this.props = Object.freeze({ ...props });
  }

  esIgualA(otro: ObjetoDeValor<Props>): boolean {
    return this.constructor === otro.constructor && isDeepStrictEqual(this.props, otro.props);
  }
}
