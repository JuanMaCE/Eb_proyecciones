import { ObjetoDeValor } from '../../../../compartido/dominio/objeto-de-valor';
import { DatoInvalido } from '../errores';
import { Tono } from './tono';

const MAXIMO = 3;

/** Tonos por los que pasa la canción, en el orden en que suenan. Puede no tener ninguno. */
export class Tonalidades extends ObjetoDeValor<{ valores: readonly string[] }> {
  static crear(valores: readonly string[]): Tonalidades {
    const tonos = valores.map((v) => Tono.crear(v).valor);
    if (tonos.length > MAXIMO) {
      throw new DatoInvalido(`Una canción puede tener ${MAXIMO} tonos como máximo`);
    }
    if (new Set(tonos).size !== tonos.length) throw new DatoInvalido('Hay un tono repetido');
    return new Tonalidades({ valores: Object.freeze(tonos) });
  }

  get valores(): string[] {
    return [...this.props.valores];
  }
}
