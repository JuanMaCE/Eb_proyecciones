import { Inject, Injectable } from '@nestjs/common';
import { asc, eq } from 'drizzle-orm';
import {
  BASE_DE_DATOS,
  type BaseDeDatos,
} from '../../../../compartido/infraestructura/persistencia/conexion-postgres';
import { Fondo } from '../../dominio/modelo/fondo';
import type { RepositorioDeFondos } from '../../dominio/puertos/repositorio-de-fondos';
import { fondos } from './fondos.esquema';

const aFondo = (fila: typeof fondos.$inferSelect): Fondo =>
  Fondo.reconstruir(fila.id, { nombre: fila.nombre, tipo: fila.tipo, ubicacion: fila.ubicacion });

@Injectable()
export class RepositorioDeFondosDrizzle implements RepositorioDeFondos {
  constructor(@Inject(BASE_DE_DATOS) private readonly db: BaseDeDatos) {}

  async listar(): Promise<Fondo[]> {
    const filas = await this.db.select().from(fondos).orderBy(asc(fondos.creadoEn), asc(fondos.id));
    return filas.map(aFondo);
  }

  async buscarPorId(id: string): Promise<Fondo | null> {
    const [fila] = await this.db.select().from(fondos).where(eq(fondos.id, id));
    return fila ? aFondo(fila) : null;
  }

  async agregar(fondo: Fondo): Promise<void> {
    await this.db.insert(fondos).values({ id: fondo.id, ...fondo.datos });
  }

  async eliminar(id: string): Promise<void> {
    await this.db.delete(fondos).where(eq(fondos.id, id));
  }
}
