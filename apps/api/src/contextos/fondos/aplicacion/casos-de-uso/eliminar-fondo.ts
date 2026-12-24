import type { CasoDeUso } from '../../../../compartido/aplicacion/caso-de-uso';
import type { AlmacenDeArchivos } from '../../dominio/puertos/almacen-de-archivos';
import type { RepositorioDeFondos } from '../../dominio/puertos/repositorio-de-fondos';

/** Devuelve false si el fondo no existía. */
export class EliminarFondo implements CasoDeUso<string, boolean> {
  constructor(
    private readonly fondos: RepositorioDeFondos,
    private readonly almacen: AlmacenDeArchivos,
  ) {}

  async ejecutar(id: string): Promise<boolean> {
    const fondo = await this.fondos.buscarPorId(id);
    if (!fondo) return false;
    // Primero la base: es preferible un archivo de sobra a un fondo que no abre.
    await this.fondos.eliminar(id);
    await this.almacen.eliminar(fondo.datos.ubicacion);
    await this.almacen.eliminar(fondo.miniatura);
    return true;
  }
}
