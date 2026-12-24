import { ErrorDeDominio } from '../../../compartido/dominio/error-de-dominio';

export class FondoInvalido extends ErrorDeDominio {
  readonly codigo = 'FONDO_INVALIDO';
}
