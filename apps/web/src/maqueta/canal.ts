export interface Contenido {
  /** De dónde salió, para que el operador pueda continuar desde ahí. */
  origen: { tipo: 'cancion'; cancionId: string; diapositiva: number };
  lineas: string[];
}

/** Lo que ve el público, como lo guarda la API. */
export interface Pantalla {
  contenido: Contenido | null;
  fondoId: string;
  negro: boolean;
  sinLetra: boolean;
  logo: boolean;
}

/**
 * Respaldo entre ventanas del mismo navegador: si el servidor falla en pleno evento,
 * el proyector de esta computadora sigue obedeciendo al operador.
 */
export type Mensaje =
  | { tipo: 'pantalla'; pantalla: Pantalla }
  | { tipo: 'pedir-pantalla' }
  /** El operador pregunta si hay proyector; el proyector responde o avisa que se cierra. */
  | { tipo: 'hay-proyector' }
  | { tipo: 'proyector-presente' }
  | { tipo: 'proyector-cerrado' };

export const abrirCanal = () => new BroadcastChannel('proyeccion');
