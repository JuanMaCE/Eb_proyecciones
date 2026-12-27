/** `local`: completa en esta computadora. `api`: se pide por internet capítulo por capítulo. */
export type OrigenDeVersion = 'local' | 'api';

export interface Version {
  id: string;
  sigla: string;
  nombre: string;
  origen: OrigenDeVersion;
}

export const VERSIONES: readonly Version[] = [
  { id: 'rv1909', sigla: 'RV1909', nombre: 'Reina-Valera 1909', origen: 'local' },
  { id: 'vbl', sigla: 'VBL', nombre: 'Versión Biblia Libre', origen: 'local' },
  { id: 'ntv', sigla: 'NTV', nombre: 'Nueva Traducción Viviente', origen: 'api' },
  { id: 'lbla', sigla: 'LBLA', nombre: 'La Biblia de las Américas', origen: 'api' },
  { id: 'msg', sigla: 'MSG', nombre: 'The Message (inglés)', origen: 'api' },
];
