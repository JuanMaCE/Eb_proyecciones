import { BadRequestException } from '@nestjs/common';
import { z } from 'zod';

/** Solo comprueba tipos; las reglas de negocio están en el dominio. */
export function leerCuerpo<T>(esquema: z.ZodType<T>, cuerpo: unknown, mensaje?: string): T {
  const resultado = esquema.safeParse(cuerpo);
  if (!resultado.success) throw new BadRequestException(mensaje ?? z.prettifyError(resultado.error));
  return resultado.data;
}
