import { type ArgumentsHost, Catch, type ExceptionFilter } from '@nestjs/common';
import type { Response } from 'express';
import { ErrorDeDominio } from '../../dominio/error-de-dominio';

@Catch(ErrorDeDominio)
export class ErrorDeDominioFilter implements ExceptionFilter<ErrorDeDominio> {
  catch(error: ErrorDeDominio, host: ArgumentsHost): void {
    host
      .switchToHttp()
      .getResponse<Response>()
      .status(422)
      .json({ statusCode: 422, codigo: error.codigo, message: error.message });
  }
}
