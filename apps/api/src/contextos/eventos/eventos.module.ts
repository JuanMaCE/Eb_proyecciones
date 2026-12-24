import { Module } from '@nestjs/common';
import { GuardarLista } from './aplicacion/casos-de-uso/guardar-lista';
import { ObtenerListas } from './aplicacion/casos-de-uso/obtener-listas';
import {
  REPOSITORIO_DE_LISTAS,
  type RepositorioDeListas,
} from './dominio/puertos/repositorio-de-listas';
import { ListasController } from './infraestructura/http/listas.controller';
import { RepositorioDeListasDrizzle } from './infraestructura/persistencia/repositorio-de-listas.drizzle';

/** Raíz de composición del contexto: aquí se enlaza cada puerto con su adaptador. */
@Module({
  controllers: [ListasController],
  providers: [
    { provide: REPOSITORIO_DE_LISTAS, useClass: RepositorioDeListasDrizzle },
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
  ],
})
export class EventosModule {}
