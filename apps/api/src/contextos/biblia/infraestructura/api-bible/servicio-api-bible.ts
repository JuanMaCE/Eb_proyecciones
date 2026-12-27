import { createHash, randomUUID } from 'node:crypto';
import { Injectable, Logger } from '@nestjs/common';
import { z } from 'zod';
import { CapituloNoDisponible, FuenteInaccesible } from '../../dominio/errores';
import { crearCapitulo } from '../../dominio/modelo/capitulo';
import type { Referencia } from '../../dominio/modelo/referencia';
import type {
  CapituloDelServicio,
  ServicioDeBiblias,
} from '../../dominio/puertos/servicio-de-biblias';
import { leerContenido, type Nodo } from './leer-contenido';

const DIRECCION = 'https://rest.api.bible/v1';
const ESPERA_MS = 8000;

/** Las tres versiones con licencia elegidas en la cuenta de API.Bible. */
const BIBLIAS: Record<string, string> = {
  ntv: '826f63861180e056-01',
  lbla: 'e3f420b9665abaeb-01',
  msg: '6f11a7de016f942e-01',
};

/** Libros que API.Bible abrevia de otra manera. */
const LIBROS: Record<string, string> = {
  SOL: 'SNG', EZE: 'EZK', JOE: 'JOL', NAH: 'NAM', MAR: 'MRK', JOH: 'JHN',
  PHI: 'PHP', JAM: 'JAS', '1JO': '1JN', '2JO': '2JN', '3JO': '3JN',
};

const respuestaDeCapitulo = z.object({
  data: z.object({
    content: z.array(z.custom<Nodo>((n) => typeof n === 'object' && n !== null)),
    copyright: z.string().nullish(),
  }),
  meta: z.object({ fumsToken: z.string().nullish() }).nullish(),
});

@Injectable()
export class ServicioApiBible implements ServicioDeBiblias {
  private readonly logger = new Logger(ServicioApiBible.name);
  private readonly clave = process.env.API_BIBLE_KEY?.trim() ?? '';
  /** Identificadores anónimos que pide el aviso de uso. */
  private readonly dispositivo = createHash('sha256').update(`eb-${this.clave}`).digest('hex');
  private readonly sesion = randomUUID();

  get configurado(): boolean {
    return this.clave !== '';
  }

  async pedir(version: string, { libro, capitulo }: Referencia): Promise<CapituloDelServicio> {
    if (!this.configurado) throw new FuenteInaccesible('Falta la clave de API.Bible en el archivo .env');
    const opciones = new URLSearchParams({
      'content-type': 'json',
      'include-notes': 'false',
      'include-titles': 'false',
      'include-chapter-numbers': 'false',
    });
    const ruta = `/bibles/${BIBLIAS[version]}/chapters/${LIBROS[libro] ?? libro}.${capitulo}`;

    let respuesta: Response;
    let cuerpo: unknown;
    try {
      respuesta = await fetch(`${DIRECCION}${ruta}?${opciones}`, {
        headers: { 'api-key': this.clave },
        signal: AbortSignal.timeout(ESPERA_MS),
      });
      cuerpo = await respuesta.json().catch(() => null);
    } catch {
      throw new FuenteInaccesible('Este capítulo no está guardado y no hay conexión a internet');
    }
    if (respuesta.status === 404) {
      throw new CapituloNoDisponible('Esta versión no tiene ese capítulo');
    }
    const leida = respuestaDeCapitulo.safeParse(cuerpo);
    if (!respuesta.ok || !leida.success) {
      this.logger.warn(`API.Bible respondió ${respuesta.status} en ${ruta}`);
      throw new FuenteInaccesible(
        respuesta.status === 401 || respuesta.status === 403
          ? 'API.Bible no aceptó la clave o el permiso de esta versión'
          : respuesta.status === 429
            ? 'Se agotaron las consultas de API.Bible por ahora'
            : 'API.Bible no pudo responder. Intenta de nuevo',
      );
    }
    const { data, meta } = leida.data;
    return {
      ...crearCapitulo(leerContenido(data.content), data.copyright ?? ''),
      comprobante: meta?.fumsToken ?? null,
    };
  }

  avisarUso(comprobante: string): void {
    const datos = new URLSearchParams({ t: comprobante, dId: this.dispositivo, sId: this.sesion });
    fetch(`https://fums.api.bible/f3?${datos}`, { signal: AbortSignal.timeout(ESPERA_MS) })
      .then((r) => r.body?.cancel())
      .catch(() => this.logger.debug('No se pudo avisar el uso a API.Bible'));
  }
}
