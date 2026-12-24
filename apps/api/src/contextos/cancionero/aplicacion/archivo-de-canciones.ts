import type { DatosEscritos } from './preparar-datos';

/** Sin el fondo: su id no significa nada en otra computadora. */
export type CancionExportada = Omit<DatosEscritos, 'fondo'>;

/** Contenido del archivo que se descarga y se vuelve a cargar. */
export interface ArchivoDeCanciones {
  formato: 'eb-canciones';
  /** Sube solo si un archivo anterior deja de poder leerse. */
  version: 1;
  canciones: CancionExportada[];
}
