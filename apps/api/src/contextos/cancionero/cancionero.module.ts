import { Module } from '@nestjs/common';
import { AsignarFondo } from './aplicacion/casos-de-uso/asignar-fondo';
import { CorregirDiapositiva } from './aplicacion/casos-de-uso/corregir-diapositiva';
import { CrearCancion } from './aplicacion/casos-de-uso/crear-cancion';
import { EditarCancion } from './aplicacion/casos-de-uso/editar-cancion';
import { EliminarCancion } from './aplicacion/casos-de-uso/eliminar-cancion';
import { ExportarCanciones } from './aplicacion/casos-de-uso/exportar-canciones';
import { ImportarCanciones } from './aplicacion/casos-de-uso/importar-canciones';
import { ListarCanciones } from './aplicacion/casos-de-uso/listar-canciones';
import { ObtenerCancion } from './aplicacion/casos-de-uso/obtener-cancion';
import {
  REPOSITORIO_DE_AUTORES,
  type RepositorioDeAutores,
} from './dominio/puertos/repositorio-de-autores';
import {
  REPOSITORIO_DE_CANCIONES,
  type RepositorioDeCanciones,
} from './dominio/puertos/repositorio-de-canciones';
import { CancionesController } from './infraestructura/http/canciones.controller';
import { RepositorioDeAutoresDrizzle } from './infraestructura/persistencia/repositorio-de-autores.drizzle';
import { RepositorioDeCancionesDrizzle } from './infraestructura/persistencia/repositorio-de-canciones.drizzle';

const REPOSITORIOS = [REPOSITORIO_DE_CANCIONES, REPOSITORIO_DE_AUTORES];

/** Raíz de composición del contexto: aquí se enlaza cada puerto con su adaptador. */
@Module({
  controllers: [CancionesController],
  providers: [
    { provide: REPOSITORIO_DE_CANCIONES, useClass: RepositorioDeCancionesDrizzle },
    { provide: REPOSITORIO_DE_AUTORES, useClass: RepositorioDeAutoresDrizzle },
    {
      provide: ListarCanciones,
      useFactory: (c: RepositorioDeCanciones, a: RepositorioDeAutores) => new ListarCanciones(c, a),
      inject: REPOSITORIOS,
    },
    {
      provide: ObtenerCancion,
      useFactory: (c: RepositorioDeCanciones, a: RepositorioDeAutores) => new ObtenerCancion(c, a),
      inject: REPOSITORIOS,
    },
    {
      provide: CrearCancion,
      useFactory: (c: RepositorioDeCanciones, a: RepositorioDeAutores) => new CrearCancion(c, a),
      inject: REPOSITORIOS,
    },
    {
      provide: EditarCancion,
      useFactory: (c: RepositorioDeCanciones, a: RepositorioDeAutores) => new EditarCancion(c, a),
      inject: REPOSITORIOS,
    },
    {
      provide: CorregirDiapositiva,
      useFactory: (c: RepositorioDeCanciones) => new CorregirDiapositiva(c),
      inject: [REPOSITORIO_DE_CANCIONES],
    },
    {
      provide: AsignarFondo,
      useFactory: (c: RepositorioDeCanciones) => new AsignarFondo(c),
      inject: [REPOSITORIO_DE_CANCIONES],
    },
    {
      provide: EliminarCancion,
      useFactory: (c: RepositorioDeCanciones) => new EliminarCancion(c),
      inject: [REPOSITORIO_DE_CANCIONES],
    },
    {
      provide: ExportarCanciones,
      useFactory: (c: RepositorioDeCanciones, a: RepositorioDeAutores) =>
        new ExportarCanciones(c, a),
      inject: REPOSITORIOS,
    },
    {
      provide: ImportarCanciones,
      useFactory: (crear: CrearCancion) => new ImportarCanciones(crear),
      inject: [CrearCancion],
    },
  ],
})
export class CancioneroModule {}
