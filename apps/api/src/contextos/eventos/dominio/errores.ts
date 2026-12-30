import { ErrorDeDominio } from '../../../compartido/dominio/error-de-dominio';

export class ListaInvalida extends ErrorDeDominio {
  readonly codigo = 'LISTA_INVALIDA';
}

/** Sin internet, o la hoja dejó de estar compartida. Las listas guardadas siguen sirviendo. */
export class HojaInaccesible extends ErrorDeDominio {
  readonly codigo = 'HOJA_INACCESIBLE';
}
