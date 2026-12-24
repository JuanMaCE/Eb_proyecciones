import { randomUUID } from 'node:crypto';
import type { CasoDeUso } from '../../../../compartido/aplicacion/caso-de-uso';
import { Fondo } from '../../dominio/modelo/fondo';
import type { AlmacenDeArchivos } from '../../dominio/puertos/almacen-de-archivos';
import type { RepositorioDeFondos } from '../../dominio/puertos/repositorio-de-fondos';

export interface AgregarFondoEntrada {
  nombre: string;
  mime: string;
  /** Rutas de los archivos recién recibidos. */
  archivo: string;
  miniatura: string;
}

export class AgregarFondo implements CasoDeUso<AgregarFondoEntrada, Fondo> {
  constructor(
    private readonly fondos: RepositorioDeFondos,
    private readonly almacen: AlmacenDeArchivos,
  ) {}

  async ejecutar(entrada: AgregarFondoEntrada): Promise<Fondo> {
    const fondo = Fondo.crear(randomUUID(), entrada);
    try {
      await this.almacen.guardar(entrada.archivo, fondo.datos.ubicacion);
      await this.almacen.guardar(entrada.miniatura, fondo.miniatura);
      await this.fondos.agregar(fondo);
    } catch (error) {
      // Sin registro en la base, los archivos quedarían ocupando disco para siempre.
      await this.almacen.eliminar(fondo.datos.ubicacion);
      await this.almacen.eliminar(fondo.miniatura);
      throw error;
    }
    return fondo;
  }
}
