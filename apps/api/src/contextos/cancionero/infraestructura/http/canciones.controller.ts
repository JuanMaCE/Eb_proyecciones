import {
  Body,
  Controller,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
} from '@nestjs/common';
import { z } from 'zod';
import { leerCuerpo } from '../../../../compartido/infraestructura/http/leer-cuerpo';
import type { CancionDetalle } from '../../aplicacion/cancion-detalle';
import { AsignarFondo } from '../../aplicacion/casos-de-uso/asignar-fondo';
import { CorregirDiapositiva } from '../../aplicacion/casos-de-uso/corregir-diapositiva';
import { CrearCancion } from '../../aplicacion/casos-de-uso/crear-cancion';
import { EditarCancion } from '../../aplicacion/casos-de-uso/editar-cancion';
import { ListarCanciones } from '../../aplicacion/casos-de-uso/listar-canciones';
import { ObtenerCancion } from '../../aplicacion/casos-de-uso/obtener-cancion';

const cuerpoCancion = z.object({
  titulo: z.string(),
  autor: z.string(),
  coautores: z.array(z.string()).optional(),
  letra: z.string(),
  tono: z.string().optional(),
  tempo: z.number().optional(),
  youtube: z.string().optional(),
  fondo: z.string().optional(),
});
const cuerpoFondo = z.object({ fondo: z.string().nullable() });
const cuerpoDiapositiva = z.object({
  seccion: z.string(),
  indice: z.int().nonnegative(),
  lineas: z.array(z.string()),
});

function exigir(existe: boolean): void {
  if (!existe) throw new NotFoundException('La canción no existe');
}

@Controller('canciones')
export class CancionesController {
  constructor(
    private readonly listarCanciones: ListarCanciones,
    private readonly obtenerCancion: ObtenerCancion,
    private readonly crearCancion: CrearCancion,
    private readonly editarCancion: EditarCancion,
    private readonly corregirDiapositiva: CorregirDiapositiva,
    private readonly asignarFondo: AsignarFondo,
  ) {}

  @Get()
  listar(): Promise<CancionDetalle[]> {
    return this.listarCanciones.ejecutar();
  }

  @Get(':id')
  async obtener(@Param('id', ParseUUIDPipe) id: string): Promise<CancionDetalle> {
    const cancion = await this.obtenerCancion.ejecutar(id);
    if (!cancion) throw new NotFoundException('La canción no existe');
    return cancion;
  }

  @Post()
  crear(@Body() cuerpo: unknown): Promise<{ id: string }> {
    return this.crearCancion.ejecutar(leerCuerpo(cuerpoCancion, cuerpo));
  }

  /** Reemplaza la canción completa: un dato opcional que no venga se borra. */
  @Put(':id')
  @HttpCode(204)
  async editar(@Param('id', ParseUUIDPipe) id: string, @Body() cuerpo: unknown): Promise<void> {
    exigir(await this.editarCancion.ejecutar({ id, ...leerCuerpo(cuerpoCancion, cuerpo) }));
  }

  @Put(':id/diapositiva')
  @HttpCode(204)
  async corregir(@Param('id', ParseUUIDPipe) id: string, @Body() cuerpo: unknown): Promise<void> {
    exigir(await this.corregirDiapositiva.ejecutar({ id, ...leerCuerpo(cuerpoDiapositiva, cuerpo) }));
  }

  @Put(':id/fondo')
  @HttpCode(204)
  async cambiarFondo(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() cuerpo: unknown,
  ): Promise<void> {
    const { fondo } = leerCuerpo(cuerpoFondo, cuerpo);
    exigir(await this.asignarFondo.ejecutar({ id, fondo: fondo ?? undefined }));
  }
}
