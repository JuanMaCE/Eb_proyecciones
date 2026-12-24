import { sql } from 'drizzle-orm';
import { check, pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const tipoDeFondo = pgEnum('tipo_de_fondo', ['video', 'imagen']);

export const fondos = pgTable(
  'fondos',
  {
    id: uuid('id').primaryKey(),
    nombre: text('nombre').notNull(),
    tipo: tipoDeFondo('tipo').notNull(),
    /** Relativa a la carpeta de archivos: videos/olas-1a2b3c4d.mp4 */
    ubicacion: text('ubicacion').notNull().unique('fondos_ubicacion_unica'),
    creadoEn: timestamp('creado_en', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check('fondos_nombre_no_vacio', sql`btrim(${t.nombre}) <> ''`),
    check('fondos_ubicacion_valida', sql`${t.ubicacion} ~ '^(videos|imagenes)/[a-z0-9.-]+$'`),
  ],
);
