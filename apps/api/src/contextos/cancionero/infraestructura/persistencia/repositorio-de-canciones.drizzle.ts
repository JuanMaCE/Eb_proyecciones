import { Inject, Injectable } from '@nestjs/common';
import { and, eq, ne, sql } from 'drizzle-orm';
import {
  BASE_DE_DATOS,
  type BaseDeDatos,
} from '../../../../compartido/infraestructura/persistencia/conexion-postgres';
import { Cancion } from '../../dominio/modelo/cancion';
import { EnlaceYoutube } from '../../dominio/modelo/enlace-youtube';
import { Letra } from '../../dominio/modelo/letra';
import { Tempo } from '../../dominio/modelo/tempo';
import { Tonalidades } from '../../dominio/modelo/tonalidades';
import { Tono } from '../../dominio/modelo/tono';
import type { RepositorioDeCanciones } from '../../dominio/puertos/repositorio-de-canciones';
import { cancionAutores, canciones } from './cancionero.esquema';

type Vinculo = typeof cancionAutores.$inferSelect;

function aCancion(fila: typeof canciones.$inferSelect, vinculos: Vinculo[]): Cancion {
  const principal = vinculos.find((v) => v.rol === 'principal');
  if (!principal) throw new Error(`La canción ${fila.id} no tiene autor principal`);

  return Cancion.crear(fila.id, {
    titulo: fila.titulo,
    autorPrincipalId: principal.autorId,
    coautorIds: vinculos.filter((v) => v.rol === 'coautor').map((v) => v.autorId),
    letra: Letra.reconstituir(fila.letra),
    tonos: Tonalidades.crear(fila.tonos),
    tonoMujer: fila.tonoMujer === null ? undefined : Tono.crear(fila.tonoMujer),
    tonoHombre: fila.tonoHombre === null ? undefined : Tono.crear(fila.tonoHombre),
    tempo: fila.tempo === null ? undefined : Tempo.crear(fila.tempo),
    youtube: fila.youtubeUrl === null ? undefined : EnlaceYoutube.crear(fila.youtubeUrl),
    fondoId: fila.fondoId ?? undefined,
  });
}

@Injectable()
export class RepositorioDeCancionesDrizzle implements RepositorioDeCanciones {
  constructor(@Inject(BASE_DE_DATOS) private readonly db: BaseDeDatos) {}

  async listar(): Promise<Cancion[]> {
    const filas = await this.db
      .select()
      .from(canciones)
      .orderBy(sql`normalizar(${canciones.titulo})`, canciones.id);
    const vinculos = new Map<string, Vinculo[]>();
    for (const v of await this.db.select().from(cancionAutores)) {
      vinculos.set(v.cancionId, [...(vinculos.get(v.cancionId) ?? []), v]);
    }
    return filas.map((fila) => aCancion(fila, vinculos.get(fila.id) ?? []));
  }

  async buscarPorId(id: string): Promise<Cancion | null> {
    const [fila] = await this.db.select().from(canciones).where(eq(canciones.id, id));
    if (!fila) return null;
    const vinculos = await this.db
      .select()
      .from(cancionAutores)
      .where(eq(cancionAutores.cancionId, id));
    return aCancion(fila, vinculos);
  }

  async existeOtraIgual({ id, datos }: Cancion): Promise<boolean> {
    const filas = await this.db
      .select({ id: canciones.id })
      .from(canciones)
      .innerJoin(cancionAutores, eq(cancionAutores.cancionId, canciones.id))
      .where(
        and(
          ne(canciones.id, id),
          eq(cancionAutores.autorId, datos.autorPrincipalId),
          eq(cancionAutores.rol, 'principal'),
          sql`normalizar(${canciones.titulo}) = normalizar(${datos.titulo})`,
        ),
      )
      .limit(1);
    return filas.length > 0;
  }

  async eliminar(id: string): Promise<void> {
    await this.db.delete(canciones).where(eq(canciones.id, id));
  }

  async guardar(cancion: Cancion): Promise<void> {
    const {
      titulo,
      letra,
      tonos,
      tonoMujer,
      tonoHombre,
      tempo,
      youtube,
      fondoId,
      autorPrincipalId,
      coautorIds,
    } = cancion.datos;
    const valores = {
      titulo,
      letra: letra.contenido,
      tonos: tonos.valores,
      tonoMujer: tonoMujer?.valor ?? null,
      tonoHombre: tonoHombre?.valor ?? null,
      tempo: tempo?.bpm ?? null,
      youtubeUrl: youtube?.url ?? null,
      fondoId: fondoId ?? null,
    };

    await this.db.transaction(async (tx) => {
      await tx
        .insert(canciones)
        .values({ id: cancion.id, ...valores })
        .onConflictDoUpdate({
          target: canciones.id,
          set: { ...valores, actualizadaEn: new Date() },
        });
      await tx.delete(cancionAutores).where(eq(cancionAutores.cancionId, cancion.id));
      await tx.insert(cancionAutores).values([
        { cancionId: cancion.id, autorId: autorPrincipalId, rol: 'principal' as const },
        ...coautorIds.map((autorId) => ({
          cancionId: cancion.id,
          autorId,
          rol: 'coautor' as const,
        })),
      ]);
    });
  }
}
