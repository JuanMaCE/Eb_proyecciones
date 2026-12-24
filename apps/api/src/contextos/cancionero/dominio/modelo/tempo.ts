import { ObjetoDeValor } from '../../../../compartido/dominio/objeto-de-valor';
import { DatoInvalido } from '../errores';

export class Tempo extends ObjetoDeValor<{ bpm: number }> {
  static crear(bpm: number): Tempo {
    if (!Number.isInteger(bpm) || bpm < 20 || bpm > 300) {
      throw new DatoInvalido('El tempo debe ser un número entero entre 20 y 300 BPM');
    }
    return new Tempo({ bpm });
  }

  get bpm(): number {
    return this.props.bpm;
  }
}
