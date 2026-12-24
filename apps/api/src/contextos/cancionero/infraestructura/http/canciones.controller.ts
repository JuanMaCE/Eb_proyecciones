import {
  BadRequestException,
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { z } from 'zod';
import { CrearCancion } from '../../aplicacion/casos-de-uso/crear-cancion';
import { type CancionDetalle, ObtenerCancion } from '../../aplicacion/casos-de-uso/obtener-cancion';

/** Solo comprueba tipos; las reglas de negocio están en el dominio. */
const cuerpoCrear = z.object({
  titulo: z.string(),
  autor: z.string(),
  coautores: z.array(z.string()).optional(),
  letra: z.string(),
  tono: z.string().optional(),
  tempo: z.number().optional(),
  youtube: z.string().optional(),
});

@Controller('canciones')
export class CancionesController {
  constructor(
    private readonly crearCancion: CrearCancion,
    private readonly obtenerCancion: ObtenerCancion,
  ) {}

  @Post()
  async crear(@Body() cuerpo: unknown): Promise<{ id: string }> {
    const resultado = cuerpoCrear.safeParse(cuerpo);
    if (!resultado.success) throw new BadRequestException(z.prettifyError(resultado.error));
    return this.crearCancion.ejecutar(resultado.data);
  }

  @Get(':id')
  async obtener(@Param('id', ParseUUIDPipe) id: string): Promise<CancionDetalle> {
    const cancion = await this.obtenerCancion.ejecutar(id);
    if (!cancion) throw new NotFoundException('La canción no existe');
    return cancion;
  }
}
