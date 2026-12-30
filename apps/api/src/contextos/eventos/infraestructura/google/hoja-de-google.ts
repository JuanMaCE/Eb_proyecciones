import { Injectable, Logger } from '@nestjs/common';
import { HojaInaccesible } from '../../dominio/errores';
import type { HojaDeListas } from '../../dominio/puertos/hoja-de-listas';
import { leerCsv } from './leer-csv';

const ESPERA_MS = 8000;

/** Lee una hoja compartida como "cualquier persona con el enlace", sin cuenta ni clave. */
@Injectable()
export class HojaDeGoogle implements HojaDeListas {
  private readonly logger = new Logger(HojaDeGoogle.name);
  private readonly id = /\/spreadsheets\/d\/([\w-]+)/.exec(process.env.HOJA_DE_LISTAS ?? '')?.[1];

  get configurada(): boolean {
    return this.id !== undefined;
  }

  async leer(): Promise<string[][][]> {
    // Se buscan las pestañas cada vez: así aparece sola la del siguiente bimestre.
    const vista = await this.pedir('htmlview', 'text/html');
    const pestanas = new Set([...vista.matchAll(/\bgid: "(\d+)"/g)].map((m) => m[1]));
    if (pestanas.size === 0) {
      this.logger.warn('La vista de la hoja no muestra pestañas');
      throw new HojaInaccesible('No se pudo leer la hoja de cálculo. Revisa que siga compartida');
    }
    return Promise.all(
      [...pestanas].map(async (gid) =>
        leerCsv(await this.pedir(`export?format=csv&gid=${gid}`, 'text/csv')),
      ),
    );
  }

  private async pedir(ruta: string, tipo: string): Promise<string> {
    let respuesta: Response;
    let texto: string;
    try {
      respuesta = await fetch(`https://docs.google.com/spreadsheets/d/${this.id}/${ruta}`, {
        signal: AbortSignal.timeout(ESPERA_MS),
      });
      texto = await respuesta.text();
    } catch {
      throw new HojaInaccesible('No se pudo leer la hoja de cálculo: no hay conexión a internet');
    }
    // Una hoja privada responde con la página para iniciar sesión.
    if (!respuesta.ok || !respuesta.headers.get('content-type')?.startsWith(tipo)) {
      this.logger.warn(`Google respondió ${respuesta.status} al leer la hoja`);
      throw new HojaInaccesible('No se pudo leer la hoja de cálculo. Revisa que siga compartida');
    }
    return texto;
  }
}
