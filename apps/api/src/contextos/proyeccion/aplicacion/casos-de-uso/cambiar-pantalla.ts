import type { CasoDeUso } from '../../../../compartido/aplicacion/caso-de-uso';
import { type EstadoDePantalla, Pantalla } from '../../dominio/modelo/pantalla';
import type { RepositorioDePantalla } from '../../dominio/puertos/repositorio-de-pantalla';
import type { TransmisorDePantalla } from '../../dominio/puertos/transmisor-de-pantalla';

export class CambiarPantalla implements CasoDeUso<EstadoDePantalla> {
  constructor(
    private readonly repositorio: RepositorioDePantalla,
    private readonly transmisor: TransmisorDePantalla,
  ) {}

  async ejecutar(estado: EstadoDePantalla): Promise<void> {
    let pantalla = await this.repositorio.obtener();
    if (pantalla) pantalla.cambiar(estado);
    else pantalla = Pantalla.encender(estado);
    await this.repositorio.guardar(pantalla);
    this.transmisor.transmitir(pantalla);
  }
}
