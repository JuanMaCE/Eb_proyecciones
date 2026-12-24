import { Injectable, Logger, type OnApplicationShutdown } from '@nestjs/common';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';

export const BASE_DE_DATOS = Symbol('BASE_DE_DATOS');
export type BaseDeDatos = NodePgDatabase;

@Injectable()
export class ConexionPostgres implements OnApplicationShutdown {
  private readonly logger = new Logger(ConexionPostgres.name);
  private readonly pool: Pool;
  readonly db: BaseDeDatos;

  constructor() {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error('Falta la variable DATABASE_URL');

    this.pool = new Pool({ connectionString, connectionTimeoutMillis: 3000 });
    // Sin este manejador, una caída de PostgreSQL terminaría el proceso y cortaría la proyección.
    this.pool.on('error', (error) => this.logger.error(`Conexión perdida: ${error.message}`));
    this.db = drizzle({ client: this.pool });
  }

  async onApplicationShutdown(): Promise<void> {
    await this.pool.end();
  }
}
