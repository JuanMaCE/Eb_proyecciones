import { sql } from 'drizzle-orm';
import {
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

/** Forma en que se guarda la letra después de interpretar el texto con marcas. */
export interface LetraJson {
  /** Cada sección aparece una sola vez, con nombre único. Una diapositiva es una lista de líneas. */
  secciones: { nombre: string; diapositivas: string[][] }[];
  /** Nombres de sección en el orden en que se cantan; aquí se repite el coro. */
  orden: string[];
}

export const rolDeAutor = pgEnum('rol_de_autor', ['principal', 'coautor']);

export const autores = pgTable(
  'autores',
  {
    id: uuid('id').primaryKey(),
    nombre: text('nombre').notNull(),
  },
  (t) => [
    // normalizar() se crea en la migración 0000: ignora mayúsculas y tildes.
    uniqueIndex('autores_nombre_unico').on(sql`normalizar(${t.nombre})`),
    check('autores_nombre_no_vacio', sql`btrim(${t.nombre}) <> ''`),
  ],
);

export const canciones = pgTable(
  'canciones',
  {
    id: uuid('id').primaryKey(),
    titulo: text('titulo').notNull(),
    letra: jsonb('letra').$type<LetraJson>().notNull(),
    /** Cifrado americano, en el orden en que suenan: {F,G}, {C#m}. */
    tonos: text('tonos').array().notNull().default(sql`'{}'`),
    /** Tono en que se canta según quién dirige. */
    tonoMujer: text('tono_mujer'),
    tonoHombre: text('tono_hombre'),
    /** Pulsos por minuto. */
    tempo: integer('tempo'),
    youtubeUrl: text('youtube_url'),
    /** Sin llave foránea: es de otro contexto, y los fondos incluidos en la web no tienen fila. */
    fondoId: text('fondo_id'),
    creadaEn: timestamp('creada_en', { withTimezone: true }).notNull().defaultNow(),
    actualizadaEn: timestamp('actualizada_en', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    check('canciones_titulo_no_vacio', sql`btrim(${t.titulo}) <> ''`),
    // "is true" rechaza también las claves ausentes, que darían null.
    check(
      'canciones_letra_valida',
      sql`(jsonb_typeof(${t.letra} -> 'secciones') = 'array' and jsonb_typeof(${t.letra} -> 'orden') = 'array') is true`,
    ),
    check(
      'canciones_tonos_validos',
      sql`array_to_string(${t.tonos}, ',', '?') ~ '^([A-G][#b]?m?(,[A-G][#b]?m?){0,2})?$'`,
    ),
    check('canciones_tono_mujer_valido', sql`${t.tonoMujer} ~ '^[A-G][#b]?m?$'`),
    check('canciones_tono_hombre_valido', sql`${t.tonoHombre} ~ '^[A-G][#b]?m?$'`),
    check('canciones_tempo_valido', sql`${t.tempo} between 20 and 300`),
  ],
);

export const cancionAutores = pgTable(
  'cancion_autores',
  {
    cancionId: uuid('cancion_id')
      .notNull()
      .references(() => canciones.id, { onDelete: 'cascade' }),
    autorId: uuid('autor_id')
      .notNull()
      .references(() => autores.id, { onDelete: 'restrict' }),
    rol: rolDeAutor('rol').notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.cancionId, t.autorId] }),
    index('cancion_autores_autor').on(t.autorId),
    uniqueIndex('cancion_autores_un_principal')
      .on(t.cancionId)
      .where(sql`${t.rol} = 'principal'`),
  ],
);
