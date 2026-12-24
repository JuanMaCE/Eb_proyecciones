import { Inject, Injectable } from '@nestjs/common';
import { asc, eq } from 'drizzle-orm';
import {
  BASE_DE_DATOS,
  type BaseDeDatos,
} from '../../../../compartido/infraestructura/persistencia/conexion-postgres';
import { ListaInvalida } from '../../dominio/errores';
import { Fecha } from '../../dominio/modelo/fecha';
import { type Elemento, Lista } from '../../dominio/modelo/lista';
import type { RepositorioDeListas } from '../../dominio/puertos/repositorio-de-listas';
import { listaElementos, listas } from './eventos.esquema';

const LLAVE_FORANEA_INCUMPLIDA = '23503';

const aElemento = ({ cancionId }: { cancionId: string }): Elemento => ({
  tipo: 'cancion',
  cancionId,
});

@Injectable()
export class RepositorioDeListasDrizzle implements RepositorioDeListas {
  constructor(@Inject(BASE_DE_DATOS) private readonly db: BaseDeDatos) {}

  async listar(): Promise<Lista[]> {
    const filas = await this.db.select().from(listas).orderBy(asc(listas.fecha));
    const elementos = new Map<string, Elemento[]>(filas.map((f) => [f.id, []]));
    const ordenados = await this.db
      .select()
      .from(listaElementos)
      .orderBy(asc(listaElementos.posicion));
    for (const e of ordenados) elementos.get(e.listaId)?.push(aElemento(e));
    return filas.map((f) => Lista.crear(f.id, Fecha.crear(f.fecha), elementos.get(f.id)));
  }

  async buscarPorFecha(fecha: Fecha): Promise<Lista | null> {
    const [fila] = await this.db.select().from(listas).where(eq(listas.fecha, fecha.valor));
    if (!fila) return null;
    const elementos = await this.db
      .select()
      .from(listaElementos)
      .where(eq(listaElementos.listaId, fila.id))
      .orderBy(asc(listaElementos.posicion));
    return Lista.crear(fila.id, fecha, elementos.map(aElemento));
  }

  async guardar({ id, fecha, elementos }: Lista): Promise<void> {
    const filas = elementos.map(({ cancionId }, posicion) => ({ listaId: id, posicion, cancionId }));
    try {
      await this.db.transaction(async (tx) => {
        // Actualizar la fila aunque no cambie la bloquea: dos guardados a la vez no se mezclan.
        await tx
          .insert(listas)
          .values({ id, fecha: fecha.valor })
          .onConflictDoUpdate({ target: listas.id, set: { fecha: fecha.valor } });
        await tx.delete(listaElementos).where(eq(listaElementos.listaId, id));
        if (filas.length > 0) await tx.insert(listaElementos).values(filas);
      });
    } catch (error) {
      const causa = error instanceof Error ? (error.cause as { code?: string } | undefined) : null;
      if (causa?.code === LLAVE_FORANEA_INCUMPLIDA) {
        throw new ListaInvalida('Una de las canciones de la lista ya no existe');
      }
      throw error;
    }
  }
}
