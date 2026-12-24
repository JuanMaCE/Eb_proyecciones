import { Global, Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ErrorDeDominioFilter } from './infraestructura/http/error-de-dominio.filter';
import { SaludController } from './infraestructura/http/salud.controller';
import { BASE_DE_DATOS, ConexionPostgres } from './infraestructura/persistencia/conexion-postgres';

@Global()
@Module({
  controllers: [SaludController],
  providers: [
    ConexionPostgres,
    { provide: APP_FILTER, useClass: ErrorDeDominioFilter },
    {
      provide: BASE_DE_DATOS,
      useFactory: (conexion: ConexionPostgres) => conexion.db,
      inject: [ConexionPostgres],
    },
  ],
  exports: [BASE_DE_DATOS],
})
export class CompartidoModule {}
