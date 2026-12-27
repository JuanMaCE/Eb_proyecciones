import { CapituloNoDisponible } from '../errores';

export interface Versiculo {
  numero: number;
  /** Último que abarca: The Message une varios, como 1-3. Igual a `numero` si es uno solo. */
  hasta: number;
  texto: string;
}

export interface Capitulo {
  versiculos: Versiculo[];
  /** Derechos de autor, que deben mostrarse junto al texto. */
  aviso: string;
}

/** Algunas traducciones omiten versículos: llegan vacíos y no se muestran. */
export function crearCapitulo(versiculos: Versiculo[], aviso: string): Capitulo {
  const conTexto = versiculos
    .map((v) => ({ ...v, texto: v.texto.replace(/\s+/g, ' ').trim() }))
    .filter((v) => v.texto);
  if (conTexto.length === 0) throw new CapituloNoDisponible('Esta versión no tiene ese capítulo');
  return { versiculos: conTexto, aviso: aviso.replace(/\s+/g, ' ').trim() };
}
