import { Module } from '@nestjs/common';
import { CambiarPantalla } from './aplicacion/casos-de-uso/cambiar-pantalla';
import { ConsultarPantalla } from './aplicacion/casos-de-uso/consultar-pantalla';
import {
  REPOSITORIO_DE_PANTALLA,
  type RepositorioDePantalla,
} from './dominio/puertos/repositorio-de-pantalla';
import {
  TRANSMISOR_DE_PANTALLA,
  type TransmisorDePantalla,
} from './dominio/puertos/transmisor-de-pantalla';
import { PantallaController } from './infraestructura/http/pantalla.controller';
import { TransmisorDePantallaSse } from './infraestructura/http/transmisor-de-pantalla.sse';
import { RepositorioDePantallaEnMemoria } from './infraestructura/memoria/repositorio-de-pantalla.memoria';

const PUERTOS = [REPOSITORIO_DE_PANTALLA, TRANSMISOR_DE_PANTALLA];

/** Raíz de composición del contexto: aquí se enlaza cada puerto con su adaptador. */
@Module({
  controllers: [PantallaController],
  providers: [
    TransmisorDePantallaSse,
    { provide: TRANSMISOR_DE_PANTALLA, useExisting: TransmisorDePantallaSse },
    { provide: REPOSITORIO_DE_PANTALLA, useClass: RepositorioDePantallaEnMemoria },
    {
      provide: CambiarPantalla,
      useFactory: (r: RepositorioDePantalla, t: TransmisorDePantalla) => new CambiarPantalla(r, t),
      inject: PUERTOS,
    },
    {
      provide: ConsultarPantalla,
      useFactory: (r: RepositorioDePantalla, t: TransmisorDePantalla) =>
        new ConsultarPantalla(r, t),
      inject: PUERTOS,
    },
  ],
})
export class ProyeccionModule {}
