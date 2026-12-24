import { rm } from 'node:fs/promises';
import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Inject,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Post,
  Res,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { AgregarFondo } from '../../aplicacion/casos-de-uso/agregar-fondo';
import { EliminarFondo } from '../../aplicacion/casos-de-uso/eliminar-fondo';
import type { Fondo } from '../../dominio/modelo/fondo';
import {
  REPOSITORIO_DE_FONDOS,
  type RepositorioDeFondos,
} from '../../dominio/puertos/repositorio-de-fondos';
import { CARPETA_DE_ARCHIVOS, CARPETA_TEMPORAL } from '../archivos/almacen-en-disco';

const TAMANO_MAXIMO = 500 * 1024 * 1024;

interface ArchivoRecibido {
  path: string;
  mimetype: string;
}

type Recibidos = Partial<Record<'archivo' | 'miniatura', ArchivoRecibido[]>>;

const aRespuesta = ({ id, datos }: Fondo) => ({ id, ...datos });

@Controller('fondos')
export class FondosController {
  constructor(
    @Inject(REPOSITORIO_DE_FONDOS) private readonly fondos: RepositorioDeFondos,
    private readonly agregarFondo: AgregarFondo,
    private readonly eliminarFondo: EliminarFondo,
  ) {}

  @Get()
  async listar() {
    return (await this.fondos.listar()).map(aRespuesta);
  }

  @Post()
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'archivo', maxCount: 1 },
        { name: 'miniatura', maxCount: 1 },
      ],
      { dest: CARPETA_TEMPORAL, limits: { fileSize: TAMANO_MAXIMO } },
    ),
  )
  async agregar(@UploadedFiles() recibidos: Recibidos, @Body('nombre') nombre: unknown) {
    const archivo = recibidos?.archivo?.[0];
    const miniatura = recibidos?.miniatura?.[0];
    try {
      if (!archivo || miniatura?.mimetype !== 'image/jpeg' || typeof nombre !== 'string') {
        throw new BadRequestException('Envía nombre, archivo y una miniatura JPG');
      }
      const fondo = await this.agregarFondo.ejecutar({
        nombre,
        mime: archivo.mimetype,
        archivo: archivo.path,
        miniatura: miniatura.path,
      });
      return aRespuesta(fondo);
    } finally {
      // Si se guardaron, ya no están aquí.
      for (const r of [archivo, miniatura]) if (r) await rm(r.path, { force: true });
    }
  }

  @Delete(':id')
  @HttpCode(204)
  async eliminar(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    if (!(await this.eliminarFondo.ejecutar(id))) throw new NotFoundException('El fondo no existe');
  }

  @Get(':id/archivo')
  async archivo(@Param('id', ParseUUIDPipe) id: string, @Res() res: Response): Promise<void> {
    enviar(res, (await this.buscar(id)).datos.ubicacion);
  }

  @Get(':id/miniatura')
  async miniatura(@Param('id', ParseUUIDPipe) id: string, @Res() res: Response): Promise<void> {
    enviar(res, (await this.buscar(id)).miniatura);
  }

  private async buscar(id: string): Promise<Fondo> {
    const fondo = await this.fondos.buscarPorId(id);
    if (!fondo) throw new NotFoundException('El fondo no existe');
    return fondo;
  }
}

/** Responde por partes cuando el navegador lo pide, como necesita un video en bucle. */
function enviar(res: Response, ubicacion: string): void {
  res.set('X-Content-Type-Options', 'nosniff');
  const opciones = { root: CARPETA_DE_ARCHIVOS, maxAge: '365d', immutable: true };
  res.sendFile(ubicacion, opciones, (error) => {
    if (!error || res.headersSent) return;
    res
      .status(404)
      .set('Cache-Control', 'no-store')
      .json({ statusCode: 404, message: 'El archivo ya no está en la carpeta' });
  });
}
