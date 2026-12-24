import { ErrorDeDominio } from '../../../compartido/dominio/error-de-dominio';

export class ListaInvalida extends ErrorDeDominio {
  readonly codigo = 'LISTA_INVALIDA';
}
