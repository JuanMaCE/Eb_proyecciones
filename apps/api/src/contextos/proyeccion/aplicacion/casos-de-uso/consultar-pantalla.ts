import type { CasoDeUso } from '../../../../compartido/aplicacion/caso-de-uso';
import type { EstadoDePantalla } from '../../dominio/modelo/pantalla';
import type { RepositorioDePantalla } from '../../dominio/puertos/repositorio-de-pantalla';
import type { TransmisorDePantalla } from '../../dominio/puertos/transmisor-de-pantalla';

export interface SituacionDePantalla {
  pantalla: Readonly<EstadoDePantalla> | null;
  proyectores: number;
}

export class ConsultarPantalla implements CasoDeUso<void, SituacionDePantalla> {
  constructor(
    private readonly repositorio: RepositorioDePantalla,
    private readonly transmisor: TransmisorDePantalla,
  ) {}

  async ejecutar(): Promise<SituacionDePantalla> {
    const pantalla = await this.repositorio.obtener();
    return {
      pantalla: pantalla?.estado ?? null,
      proyectores: this.transmisor.contarProyectores(),
    };
  }
}
