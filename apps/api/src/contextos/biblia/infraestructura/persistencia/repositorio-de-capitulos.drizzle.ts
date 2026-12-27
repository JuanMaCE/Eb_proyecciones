import { Inject, Injectable } from '@nestjs/common';
import { and, eq, lt } from 'drizzle-orm';
import {
  BASE_DE_DATOS,
  type BaseDeDatos,
} from '../../../../compartido/infraestructura/persistencia/conexion-postgres';
import type { Referencia } from '../../dominio/modelo/referencia';
import type {
  CapituloGuardado,
  RepositorioDeCapitulos,
} from '../../dominio/puertos/repositorio-de-capitulos';
import { bibliaCapitulos as tabla } from './biblia.esquema';

const es = (version: string, { libro, capitulo }: Referencia) =>
  and(eq(tabla.version, version), eq(tabla.libro, libro), eq(tabla.capitulo, capitulo));

@Injectable()
export class RepositorioDeCapitulosDrizzle implements RepositorioDeCapitulos {
  constructor(@Inject(BASE_DE_DATOS) private readonly db: BaseDeDatos) {}

  async buscar(version: string, referencia: Referencia): Promise<CapituloGuardado | null> {
    const [fila] = await this.db.select().from(tabla).where(es(version, referencia));
    if (!fila) return null;
    const { versiculos, aviso, comprobante, obtenidoEn } = fila;
    return { versiculos, aviso, comprobante, obtenidoEn };
  }

  async guardar(version: string, referencia: Referencia, capitulo: CapituloGuardado): Promise<void> {
    await this.db
      .insert(tabla)
      .values({ version, ...referencia, ...capitulo })
      .onConflictDoUpdate({
        target: [tabla.version, tabla.libro, tabla.capitulo],
        set: { ...capitulo },
      });
  }

  async eliminar(version: string, referencia: Referencia): Promise<void> {
    await this.db.delete(tabla).where(es(version, referencia));
  }

  async eliminarAnterioresA(fecha: Date): Promise<void> {
    await this.db.delete(tabla).where(lt(tabla.obtenidoEn, fecha));
  }
}
