import {
  Controller,
  Get,
  Inject,
  NotFoundException,
  Param,
  ParseIntPipe,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ObtenerCapitulo } from '../../aplicacion/casos-de-uso/obtener-capitulo';
import {
  CapituloNoDisponible,
  FuenteInaccesible,
  ReferenciaInvalida,
} from '../../dominio/errores';
import type { Capitulo } from '../../dominio/modelo/capitulo';
import { VERSIONES, type Version } from '../../dominio/modelo/version';
import {
  SERVICIO_DE_BIBLIAS,
  type ServicioDeBiblias,
} from '../../dominio/puertos/servicio-de-biblias';

@Controller('biblia')
export class BibliaController {
  constructor(
    private readonly obtenerCapitulo: ObtenerCapitulo,
    @Inject(SERVICIO_DE_BIBLIAS) private readonly servicio: ServicioDeBiblias,
  ) {}

  /** Sin la clave de API.Bible solo se ofrecen las que están en esta computadora. */
  @Get('versiones')
  versiones(): Version[] {
    return VERSIONES.filter((v) => v.origen === 'local' || this.servicio.configurado);
  }

  @Get(':version/:libro/:capitulo')
  async capitulo(
    @Param('version') version: string,
    @Param('libro') libro: string,
    @Param('capitulo', ParseIntPipe) capitulo: number,
  ): Promise<Capitulo> {
    try {
      return await this.obtenerCapitulo.ejecutar({ version, libro, capitulo });
    } catch (error) {
      if (error instanceof FuenteInaccesible) throw new ServiceUnavailableException(error.message);
      if (error instanceof CapituloNoDisponible || error instanceof ReferenciaInvalida) {
        throw new NotFoundException(error.message);
      }
      throw error;
    }
  }
}
