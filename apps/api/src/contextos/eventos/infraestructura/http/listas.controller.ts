import { Body, Controller, Get, HttpCode, Param, Put } from '@nestjs/common';
import { z } from 'zod';
import { leerCuerpo } from '../../../../compartido/infraestructura/http/leer-cuerpo';
import { GuardarLista } from '../../aplicacion/casos-de-uso/guardar-lista';
import { type ListaDetalle, ObtenerListas } from '../../aplicacion/casos-de-uso/obtener-listas';

const cuerpoLista = z.object({
  elementos: z.array(z.object({ tipo: z.literal('cancion'), cancionId: z.uuid() })),
});

@Controller('listas')
export class ListasController {
  constructor(
    private readonly obtenerListas: ObtenerListas,
    private readonly guardarLista: GuardarLista,
  ) {}

  @Get()
  listar(): Promise<ListaDetalle[]> {
    return this.obtenerListas.ejecutar();
  }

  @Put(':fecha')
  @HttpCode(204)
  async guardar(@Param('fecha') fecha: string, @Body() cuerpo: unknown): Promise<void> {
    await this.guardarLista.ejecutar({ fecha, ...leerCuerpo(cuerpoLista, cuerpo) });
  }
}
