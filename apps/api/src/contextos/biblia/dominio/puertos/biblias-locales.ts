import type { Capitulo } from '../modelo/capitulo';
import type { Referencia } from '../modelo/referencia';

export const BIBLIAS_LOCALES = Symbol('BIBLIAS_LOCALES');

export interface BibliasLocales {
  leer(version: string, referencia: Referencia): Promise<Capitulo>;
}
