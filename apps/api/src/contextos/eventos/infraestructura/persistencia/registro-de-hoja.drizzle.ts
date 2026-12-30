import { Inject, Injectable } from '@nestjs/common';
import { asc, eq } from 'drizzle-orm';
import {
  BASE_DE_DATOS,
  type BaseDeDatos,
} from '../../../../compartido/infraestructura/persistencia/conexion-postgres';
// Misma excepción que en el esquema: solo se leen los nombres de sus tablas.
import {
  autores,
  cancionAutores,
  canciones,
} from '../../../cancionero/infraestructura/persistencia/cancionero.esquema';
import type { CancionConocida } from '../../dominio/modelo/plan-de-hoja';
import type { RegistroDeHoja } from '../../dominio/puertos/registro-de-hoja';
import { hojaAplicadas, hojaNombres } from './eventos.esquema';

@Injectable()
export class RegistroDeHojaDrizzle implements RegistroDeHoja {
  constructor(@Inject(BASE_DE_DATOS) private readonly db: BaseDeDatos) {}

  async canciones(): Promise<CancionConocida[]> {
    const filas = await this.db
      .select({ id: canciones.id, titulo: canciones.titulo, autor: autores.nombre })
      .from(canciones)
      .innerJoin(cancionAutores, eq(cancionAutores.cancionId, canciones.id))
      .innerJoin(autores, eq(autores.id, cancionAutores.autorId))
      .orderBy(asc(canciones.titulo), asc(cancionAutores.rol));
    const porId = new Map<string, CancionConocida>();
    for (const { id, titulo, autor } of filas) {
      const conocida = porId.get(id);
      if (conocida) conocida.autores.push(autor);
      else porId.set(id, { id, titulo, autores: [autor] });
    }
    return [...porId.values()];
  }

  async aplicadas(): Promise<Map<string, string[]>> {
    const filas = await this.db.select().from(hojaAplicadas);
    return new Map(filas.map((f) => [f.fecha, f.canciones]));
  }

  async marcarAplicada(fecha: string, ids: string[]): Promise<void> {
    await this.db
      .insert(hojaAplicadas)
      .values({ fecha, canciones: ids })
      .onConflictDoUpdate({ target: hojaAplicadas.fecha, set: { canciones: ids } });
  }

  async nombres(): Promise<Map<string, string>> {
    const filas = await this.db.select().from(hojaNombres);
    return new Map(filas.map((f) => [f.nombre, f.cancionId]));
  }

  async recordarNombre(nombre: string, cancionId: string): Promise<void> {
    await this.db
      .insert(hojaNombres)
      .values({ nombre, cancionId })
      .onConflictDoUpdate({ target: hojaNombres.nombre, set: { cancionId } });
  }
}
