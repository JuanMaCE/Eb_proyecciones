import { Body, Controller, Get, HttpCode, type MessageEvent, Put, Sse } from '@nestjs/common';
import type { Observable } from 'rxjs';
import { z } from 'zod';
import { leerCuerpo } from '../../../../compartido/infraestructura/http/leer-cuerpo';
import { CambiarPantalla } from '../../aplicacion/casos-de-uso/cambiar-pantalla';
import {
  ConsultarPantalla,
  type SituacionDePantalla,
} from '../../aplicacion/casos-de-uso/consultar-pantalla';
import { TransmisorDePantallaSse } from './transmisor-de-pantalla.sse';

const cuerpoPantalla = z.object({
  contenido: z
    .object({
      origen: z.discriminatedUnion('tipo', [
        z.object({
          tipo: z.literal('cancion'),
          cancionId: z.uuid(),
          diapositiva: z.number(),
        }),
        z.object({
          tipo: z.literal('versiculo'),
          version: z.string(),
          libro: z.string(),
          capitulo: z.number(),
          versiculo: z.number(),
          parte: z.number(),
        }),
      ]),
      lineas: z.array(z.string()),
      pie: z.object({ cita: z.string(), aviso: z.string() }).optional(),
    })
    .nullable(),
  fondoId: z.string(),
  negro: z.boolean(),
  sinLetra: z.boolean(),
  logo: z.boolean(),
});

@Controller('pantalla')
export class PantallaController {
  constructor(
    private readonly cambiarPantalla: CambiarPantalla,
    private readonly consultarPantalla: ConsultarPantalla,
    private readonly transmisor: TransmisorDePantallaSse,
  ) {}

  @Get()
  consultar(): Promise<SituacionDePantalla> {
    return this.consultarPantalla.ejecutar();
  }

  @Put()
  @HttpCode(204)
  async cambiar(@Body() cuerpo: unknown): Promise<void> {
    await this.cambiarPantalla.ejecutar(leerCuerpo(cuerpoPantalla, cuerpo));
  }

  /** Conexión que cada proyector mantiene abierta. */
  @Sse('cambios')
  cambios(): Observable<MessageEvent> {
    return this.transmisor.conectar();
  }
}
