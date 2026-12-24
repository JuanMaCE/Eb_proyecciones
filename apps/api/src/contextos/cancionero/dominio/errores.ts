import { ErrorDeDominio } from '../../../compartido/dominio/error-de-dominio';

export class DatoInvalido extends ErrorDeDominio {
  readonly codigo = 'DATO_INVALIDO';
}

export class LetraInvalida extends ErrorDeDominio {
  readonly codigo = 'LETRA_INVALIDA';
}

export class CancionDuplicada extends ErrorDeDominio {
  readonly codigo = 'CANCION_DUPLICADA';
}
