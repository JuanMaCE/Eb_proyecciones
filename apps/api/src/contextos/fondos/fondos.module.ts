import { Module } from '@nestjs/common';
import { AgregarFondo } from './aplicacion/casos-de-uso/agregar-fondo';
import { EliminarFondo } from './aplicacion/casos-de-uso/eliminar-fondo';
import { ALMACEN_DE_ARCHIVOS, type AlmacenDeArchivos } from './dominio/puertos/almacen-de-archivos';
import {
  REPOSITORIO_DE_FONDOS,
  type RepositorioDeFondos,
} from './dominio/puertos/repositorio-de-fondos';
import { AlmacenEnDisco } from './infraestructura/archivos/almacen-en-disco';
import { FondosController } from './infraestructura/http/fondos.controller';
import { RepositorioDeFondosDrizzle } from './infraestructura/persistencia/repositorio-de-fondos.drizzle';

const PUERTOS = [REPOSITORIO_DE_FONDOS, ALMACEN_DE_ARCHIVOS];

/** Raíz de composición del contexto: aquí se enlaza cada puerto con su adaptador. */
@Module({
  controllers: [FondosController],
  providers: [
    { provide: REPOSITORIO_DE_FONDOS, useClass: RepositorioDeFondosDrizzle },
    { provide: ALMACEN_DE_ARCHIVOS, useClass: AlmacenEnDisco },
    {
      provide: AgregarFondo,
      useFactory: (f: RepositorioDeFondos, a: AlmacenDeArchivos) => new AgregarFondo(f, a),
      inject: PUERTOS,
    },
    {
      provide: EliminarFondo,
      useFactory: (f: RepositorioDeFondos, a: AlmacenDeArchivos) => new EliminarFondo(f, a),
      inject: PUERTOS,
    },
  ],
})
export class FondosModule {}
