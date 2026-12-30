import { date, index, integer, pgTable, primaryKey, text, unique, uuid } from 'drizzle-orm/pg-core';
// Única excepción a "un contexto no importa otro": la llave foránea necesita conocer la tabla.
import { canciones } from '../../../cancionero/infraestructura/persistencia/cancionero.esquema';

export const listas = pgTable('listas', {
  id: uuid('id').primaryKey(),
  fecha: date('fecha', { mode: 'string' }).notNull().unique('listas_fecha_unica'),
});

/** Une cada lista con sus canciones. Al llegar otros contenidos compartirán aquí el mismo orden. */
export const listaElementos = pgTable(
  'lista_elementos',
  {
    listaId: uuid('lista_id')
      .notNull()
      .references(() => listas.id, { onDelete: 'cascade' }),
    /** Orden en que se proyecta. Puede tener saltos si se eliminó una canción. */
    posicion: integer('posicion').notNull(),
    cancionId: uuid('cancion_id')
      .notNull()
      .references(() => canciones.id, { onDelete: 'cascade' }),
  },
  (t) => [
    primaryKey({ columns: [t.listaId, t.posicion] }),
    unique('lista_elementos_cancion_unica').on(t.listaId, t.cancionId),
    index('lista_elementos_cancion').on(t.cancionId),
  ],
);

/** Lo último que se puso desde la hoja de cálculo. Sin llave a `canciones`: es solo para comparar. */
export const hojaAplicadas = pgTable('hoja_aplicadas', {
  fecha: date('fecha', { mode: 'string' }).primaryKey(),
  canciones: uuid('canciones').array().notNull(),
});

/** Qué canción es cada nombre de la hoja, cuando alguien tuvo que elegir. */
export const hojaNombres = pgTable('hoja_nombres', {
  nombre: text('nombre').primaryKey(),
  cancionId: uuid('cancion_id')
    .notNull()
    .references(() => canciones.id, { onDelete: 'cascade' }),
});
