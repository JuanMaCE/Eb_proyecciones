import { Inject, Injectable } from '@nestjs/common';
import { inArray, sql } from 'drizzle-orm';
import {
  BASE_DE_DATOS,
  type BaseDeDatos,
} from '../../../../compartido/infraestructura/persistencia/conexion-postgres';
import { Autor } from '../../dominio/modelo/autor';
import type { RepositorioDeAutores } from '../../dominio/puertos/repositorio-de-autores';
import { autores } from './cancionero.esquema';

@Injectable()
export class RepositorioDeAutoresDrizzle implements RepositorioDeAutores {
  constructor(@Inject(BASE_DE_DATOS) private readonly db: BaseDeDatos) {}

  async buscarPorNombre(nombre: string): Promise<Autor | null> {
    const [fila] = await this.db
      .select()
      .from(autores)
      .where(sql`normalizar(${autores.nombre}) = normalizar(${nombre})`);
    return fila ? Autor.crear(fila.id, fila.nombre) : null;
  }

  async buscarPorIds(ids: string[]): Promise<Autor[]> {
    const filas = await this.db.select().from(autores).where(inArray(autores.id, ids));
    return filas.map((f) => Autor.crear(f.id, f.nombre));
  }

  async guardar(autor: Autor): Promise<void> {
    const { id, nombre } = autor;
    await this.db
      .insert(autores)
      .values({ id, nombre })
      .onConflictDoUpdate({ target: autores.id, set: { nombre } });
  }
}
