import { ObjetoDeValor } from '../../../../compartido/dominio/objeto-de-valor';
import { DatoInvalido } from '../errores';

/** Tonalidad en cifrado americano: `F`, `Bb`, `C#m`. */
export class Tono extends ObjetoDeValor<{ valor: string }> {
  static crear(valor: string): Tono {
    const limpio = valor.trim();
    if (!/^[A-G][#b]?m?$/.test(limpio)) {
      throw new DatoInvalido(`Tono inválido: "${valor}". Ejemplos: F, Bb, C#m`);
    }
    return new Tono({ valor: limpio });
  }

  get valor(): string {
    return this.props.valor;
  }
}
