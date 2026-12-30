import { Body, Controller, Get, HttpCode, Inject, Param, Post, Put } from '@nestjs/common';
import { z } from 'zod';
import { leerCuerpo } from '../../../../compartido/infraestructura/http/leer-cuerpo';
import { GuardarLista } from '../../aplicacion/casos-de-uso/guardar-lista';
import { type ListaDetalle, ObtenerListas } from '../../aplicacion/casos-de-uso/obtener-listas';
import {
  type ResultadoDeHoja,
  SincronizarConHoja,
} from '../../aplicacion/casos-de-uso/sincronizar-con-hoja';
import { simplificarNombre } from '../../dominio/modelo/plan-de-hoja';
import { REGISTRO_DE_HOJA, type RegistroDeHoja } from '../../dominio/puertos/registro-de-hoja';

const cuerpoHoja = z.object({ hoy: z.string() });
const cuerpoNombre = z.object({ nombre: z.string().trim().min(1), cancionId: z.uuid() });
const cuerpoLista = z.object({
  elementos: z.array(z.object({ tipo: z.literal('cancion'), cancionId: z.uuid() })),
});

@Controller('listas')
export class ListasController {
  constructor(
    private readonly obtenerListas: ObtenerListas,
    private readonly guardarLista: GuardarLista,
    private readonly sincronizarConHoja: SincronizarConHoja,
    @Inject(REGISTRO_DE_HOJA) private readonly registro: RegistroDeHoja,
  ) {}

  @Get()
  listar(): Promise<ListaDetalle[]> {
    return this.obtenerListas.ejecutar();
  }

  /** `hoy` lo dice el operador: el servidor puede estar en otra zona horaria. */
  @Post('hoja')
  @HttpCode(200)
  sincronizar(@Body() cuerpo: unknown): Promise<ResultadoDeHoja> {
    return this.sincronizarConHoja.ejecutar(leerCuerpo(cuerpoHoja, cuerpo).hoy);
  }

  /** Qué canción es un nombre de la hoja; se recuerda para las siguientes fechas. */
  @Put('hoja/nombres')
  @HttpCode(204)
  async recordarNombre(@Body() cuerpo: unknown): Promise<void> {
    const { nombre, cancionId } = leerCuerpo(cuerpoNombre, cuerpo);
    await this.registro.recordarNombre(simplificarNombre(nombre), cancionId);
  }

  @Put(':fecha')
  @HttpCode(204)
  async guardar(@Param('fecha') fecha: string, @Body() cuerpo: unknown): Promise<void> {
    await this.guardarLista.ejecutar({ fecha, ...leerCuerpo(cuerpoLista, cuerpo) });
  }
}
