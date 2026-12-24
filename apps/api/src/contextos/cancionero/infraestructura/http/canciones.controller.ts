import {
  Body,
  Controller,
  Delete,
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
import type { ArchivoDeCanciones } from '../../aplicacion/archivo-de-canciones';
import type { CancionDetalle } from '../../aplicacion/cancion-detalle';
import { AsignarFondo } from '../../aplicacion/casos-de-uso/asignar-fondo';
import { CorregirDiapositiva } from '../../aplicacion/casos-de-uso/corregir-diapositiva';
import { CrearCancion } from '../../aplicacion/casos-de-uso/crear-cancion';
import { EditarCancion } from '../../aplicacion/casos-de-uso/editar-cancion';
import { EliminarCancion } from '../../aplicacion/casos-de-uso/eliminar-cancion';
import { ExportarCanciones } from '../../aplicacion/casos-de-uso/exportar-canciones';
import {
  ImportarCanciones,
  type ResultadoDeImportar,
} from '../../aplicacion/casos-de-uso/importar-canciones';
import { ListarCanciones } from '../../aplicacion/casos-de-uso/listar-canciones';
import { ObtenerCancion } from '../../aplicacion/casos-de-uso/obtener-cancion';

const cuerpoCancion = z.object({
  titulo: z.string(),
  autor: z.string(),
  coautores: z.array(z.string()).optional(),
  letra: z.string(),
  tonos: z.array(z.string()).optional(),
  tonoMujer: z.string().optional(),
  tonoHombre: z.string().optional(),
  tempo: z.number().optional(),
  youtube: z.string().optional(),
  fondo: z.string().optional(),
});
const cuerpoExportar = z.object({ ids: z.array(z.uuid()) });
/** Los archivos exportados antes de admitir varios tonos traen uno solo, en `tono`. */
const cancionDeArchivo = cuerpoCancion
  .omit({ fondo: true })
  .extend({ tono: z.string().optional() })
  .transform(({ tono, ...c }) => ({ ...c, tonos: c.tonos ?? (tono ? [tono] : []) }));
const cuerpoImportar = z.object({
  formato: z.literal('eb-canciones'),
  version: z.literal(1),
  canciones: z.array(cancionDeArchivo),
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
    private readonly eliminarCancion: EliminarCancion,
    private readonly exportarCanciones: ExportarCanciones,
    private readonly importarCanciones: ImportarCanciones,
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

  /** Es POST porque cientos de ids no caben en una dirección. */
  @Post('exportar')
  @HttpCode(200)
  exportar(@Body() cuerpo: unknown): Promise<ArchivoDeCanciones> {
    return this.exportarCanciones.ejecutar(leerCuerpo(cuerpoExportar, cuerpo).ids);
  }

  @Post('importar')
  @HttpCode(200)
  importar(@Body() cuerpo: unknown): Promise<ResultadoDeImportar> {
    const mensaje = 'El archivo no es una exportación de canciones válida';
    return this.importarCanciones.ejecutar(leerCuerpo(cuerpoImportar, cuerpo, mensaje).canciones);
  }

  @Delete(':id')
  @HttpCode(204)
  async eliminar(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    exigir(await this.eliminarCancion.ejecutar(id));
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
