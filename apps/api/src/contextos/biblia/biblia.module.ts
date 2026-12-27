import { Module } from '@nestjs/common';
import { ObtenerCapitulo } from './aplicacion/casos-de-uso/obtener-capitulo';
import { BIBLIAS_LOCALES, type BibliasLocales } from './dominio/puertos/biblias-locales';
import {
  REPOSITORIO_DE_CAPITULOS,
  type RepositorioDeCapitulos,
} from './dominio/puertos/repositorio-de-capitulos';
import { SERVICIO_DE_BIBLIAS, type ServicioDeBiblias } from './dominio/puertos/servicio-de-biblias';
import { ServicioApiBible } from './infraestructura/api-bible/servicio-api-bible';
import { BibliasEnArchivos } from './infraestructura/archivos/biblias-en-archivos';
import { BibliaController } from './infraestructura/http/biblia.controller';
import { RepositorioDeCapitulosDrizzle } from './infraestructura/persistencia/repositorio-de-capitulos.drizzle';

/** Raíz de composición del contexto: aquí se enlaza cada puerto con su adaptador. */
@Module({
  controllers: [BibliaController],
  providers: [
    { provide: BIBLIAS_LOCALES, useClass: BibliasEnArchivos },
    { provide: SERVICIO_DE_BIBLIAS, useClass: ServicioApiBible },
    { provide: REPOSITORIO_DE_CAPITULOS, useClass: RepositorioDeCapitulosDrizzle },
    {
      provide: ObtenerCapitulo,
      useFactory: (l: BibliasLocales, s: ServicioDeBiblias, r: RepositorioDeCapitulos) =>
        new ObtenerCapitulo(l, s, r),
      inject: [BIBLIAS_LOCALES, SERVICIO_DE_BIBLIAS, REPOSITORIO_DE_CAPITULOS],
    },
  ],
})
export class BibliaModule {}
