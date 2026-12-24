import { Controller, Get, Inject, ServiceUnavailableException } from '@nestjs/common';
import { sql } from 'drizzle-orm';
import { BASE_DE_DATOS, type BaseDeDatos } from '../persistencia/conexion-postgres';

@Controller('salud')
export class SaludController {
  constructor(@Inject(BASE_DE_DATOS) private readonly db: BaseDeDatos) {}

  @Get()
  async consultar(): Promise<{ api: 'ok'; baseDeDatos: 'ok' }> {
    try {
      await this.db.execute(sql`select 1`);
    } catch {
      throw new ServiceUnavailableException({ api: 'ok', baseDeDatos: 'sin conexión' });
    }
    return { api: 'ok', baseDeDatos: 'ok' };
  }
}
