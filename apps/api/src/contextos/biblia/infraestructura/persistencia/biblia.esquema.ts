import { index, integer, jsonb, pgTable, primaryKey, text, timestamp } from 'drizzle-orm/pg-core';
import type { Versiculo } from '../../dominio/modelo/capitulo';

/** Copias temporales de API.Bible. Se pueden borrar: se vuelven a pedir cuando hagan falta. */
export const bibliaCapitulos = pgTable(
  'biblia_capitulos',
  {
    version: text('version').notNull(),
    libro: text('libro').notNull(),
    capitulo: integer('capitulo').notNull(),
    versiculos: jsonb('versiculos').$type<Versiculo[]>().notNull(),
    aviso: text('aviso').notNull(),
    comprobante: text('comprobante'),
    obtenidoEn: timestamp('obtenido_en', { withTimezone: true }).notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.version, t.libro, t.capitulo] }),
    index('biblia_capitulos_obtenido').on(t.obtenidoEn),
  ],
);
