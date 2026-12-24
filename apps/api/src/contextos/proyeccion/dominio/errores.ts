import { ErrorDeDominio } from '../../../compartido/dominio/error-de-dominio';

export class PantallaInvalida extends ErrorDeDominio {
  readonly codigo = 'PANTALLA_INVALIDA';
}
