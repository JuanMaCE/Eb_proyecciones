import { ObjetoDeValor } from '../../../../compartido/dominio/objeto-de-valor';
import { ListaInvalida } from '../errores';

/** Día del calendario, sin hora ni zona horaria: `2026-12-24`. */
export class Fecha extends ObjetoDeValor<{ valor: string }> {
  static crear(valor: string): Fecha {
    const dia = /^[1-9]\d{3}-\d{2}-\d{2}$/.test(valor) ? new Date(`${valor}T00:00:00Z`) : null;
    // Comparar de vuelta descarta días que no existen, como el 30 de febrero.
    if (!dia || Number.isNaN(dia.getTime()) || dia.toISOString().slice(0, 10) !== valor) {
      throw new ListaInvalida(`Fecha inválida: "${valor}". Ejemplo: 2026-12-24`);
    }
    return new Fecha({ valor });
  }

  get valor(): string {
    return this.props.valor;
  }
}
