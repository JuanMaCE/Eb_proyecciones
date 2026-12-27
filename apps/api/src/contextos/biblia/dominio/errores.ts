import { ErrorDeDominio } from '../../../compartido/dominio/error-de-dominio';

export class ReferenciaInvalida extends ErrorDeDominio {
  readonly codigo = 'REFERENCIA_INVALIDA';
}

export class CapituloNoDisponible extends ErrorDeDominio {
  readonly codigo = 'CAPITULO_NO_DISPONIBLE';
}

/** Sin internet, sin cupo o con el servicio caído: puede funcionar más tarde. */
export class FuenteInaccesible extends ErrorDeDominio {
  readonly codigo = 'FUENTE_INACCESIBLE';
}
