import { Module } from '@nestjs/common';
import { GuardarLista } from './aplicacion/casos-de-uso/guardar-lista';
import { ObtenerListas } from './aplicacion/casos-de-uso/obtener-listas';
import { SincronizarConHoja } from './aplicacion/casos-de-uso/sincronizar-con-hoja';
import {
  REPOSITORIO_DE_LISTAS,
  type RepositorioDeListas,
} from './dominio/puertos/repositorio-de-listas';
import { HOJA_DE_LISTAS, type HojaDeListas } from './dominio/puertos/hoja-de-listas';
import { REGISTRO_DE_HOJA, type RegistroDeHoja } from './dominio/puertos/registro-de-hoja';
import { HojaDeGoogle } from './infraestructura/google/hoja-de-google';
import { ListasController } from './infraestructura/http/listas.controller';
import { RegistroDeHojaDrizzle } from './infraestructura/persistencia/registro-de-hoja.drizzle';
import { RepositorioDeListasDrizzle } from './infraestructura/persistencia/repositorio-de-listas.drizzle';

/** Raíz de composición del contexto: aquí se enlaza cada puerto con su adaptador. */
@Module({
  controllers: [ListasController],
  providers: [
    { provide: REPOSITORIO_DE_LISTAS, useClass: RepositorioDeListasDrizzle },
    { provide: HOJA_DE_LISTAS, useClass: HojaDeGoogle },
    { provide: REGISTRO_DE_HOJA, useClass: RegistroDeHojaDrizzle },
    {
      provide: ObtenerListas,
      useFactory: (l: RepositorioDeListas) => new ObtenerListas(l),
      inject: [REPOSITORIO_DE_LISTAS],
    },
    {
      provide: GuardarLista,
      useFactory: (l: RepositorioDeListas) => new GuardarLista(l),
      inject: [REPOSITORIO_DE_LISTAS],
    },
    {
      provide: SincronizarConHoja,
      useFactory: (
        h: HojaDeListas,
        r: RegistroDeHoja,
        l: RepositorioDeListas,
        guardar: GuardarLista,
      ) => new SincronizarConHoja(h, r, l, guardar),
      inject: [HOJA_DE_LISTAS, REGISTRO_DE_HOJA, REPOSITORIO_DE_LISTAS, GuardarLista],
    },
  ],
})
export class EventosModule {}
