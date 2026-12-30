export interface OrigenDeVersiculo {
  tipo: 'versiculo';
  version: string;
  libro: string;
  capitulo: number;
  versiculo: number;
  parte: number;
}

/** Lo que acompaña a un versículo: "Juan 3:16 · NTV" encima y los derechos de autor al pie. */
export interface Pie {
  cita: string;
  aviso: string;
}

export interface Contenido {
  /** De dónde salió, para que el operador pueda continuar desde ahí. */
  origen: { tipo: 'cancion'; cancionId: string; diapositiva: number } | OrigenDeVersiculo;
  lineas: string[];
  pie?: Pie;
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
