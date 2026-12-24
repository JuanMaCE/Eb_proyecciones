import { mkdir, rename, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { Injectable, type OnModuleInit } from '@nestjs/common';
import type { AlmacenDeArchivos } from '../../dominio/puertos/almacen-de-archivos';

export const CARPETA_DE_ARCHIVOS = resolve(process.env.CARPETA_DE_ARCHIVOS ?? '../../files');
/** Dentro de la misma carpeta: así mover el archivo recibido es instantáneo. */
export const CARPETA_TEMPORAL = join(CARPETA_DE_ARCHIVOS, '.temporales');

@Injectable()
export class AlmacenEnDisco implements AlmacenDeArchivos, OnModuleInit {
  async onModuleInit(): Promise<void> {
    // Restos de envíos que se cortaron al apagar la computadora.
    await rm(CARPETA_TEMPORAL, { recursive: true, force: true });
    for (const carpeta of ['.temporales', 'videos', 'imagenes', 'miniaturas']) {
      await mkdir(join(CARPETA_DE_ARCHIVOS, carpeta), { recursive: true });
    }
  }

  async guardar(recibido: string, ubicacion: string): Promise<void> {
    await rename(recibido, join(CARPETA_DE_ARCHIVOS, ubicacion));
  }

  async eliminar(ubicacion: string): Promise<void> {
    await rm(join(CARPETA_DE_ARCHIVOS, ubicacion), { force: true });
  }
}
