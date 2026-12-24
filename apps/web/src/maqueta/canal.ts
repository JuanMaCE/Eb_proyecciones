import type { Fondo } from './fondos';

/**
 * Enlace provisional entre ventanas del mismo navegador, solo para la maqueta.
 * Lo reemplaza el WebSocket del contexto "proyeccion".
 */
export interface EstadoEnVivo {
  lineas: string[];
  fondo: Fondo;
  negro: boolean;
  logo: boolean;
}

export type Mensaje =
  | { tipo: 'estado'; estado: EstadoEnVivo }
  | { tipo: 'pedir-estado' }
  /** El operador pregunta si hay proyector; el proyector responde o avisa que se cierra. */
  | { tipo: 'hay-proyector' }
  | { tipo: 'proyector-presente' }
  | { tipo: 'proyector-cerrado' };

export const abrirCanal = () => new BroadcastChannel('maqueta-proyeccion');
