import { useEffect, useState } from 'react';
import { abrirCanal, type Mensaje, type Pantalla } from './canal';

/** El servidor da señales cada 10 segundos; sin ellas, la red se cortó sin avisar. */
const SILENCIO_MAXIMO_MS = 25_000;
const REINTENTO_MS = 2000;

/** Lo que debe mostrar este proyector. Si pierde la conexión, conserva lo último que recibió. */
export function usePantalla(): Pantalla | null {
  const [pantalla, setPantalla] = useState<Pantalla | null>(null);

  useEffect(() => {
    const canal = abrirCanal();
    const enviar = (mensaje: Mensaje) => canal.postMessage(mensaje);
    let enLinea = false;
    let fuente: EventSource | undefined;
    let vigilante: ReturnType<typeof setTimeout>;

    const conectar = () => {
      fuente?.close();
      fuente = new EventSource('/api/pantalla/cambios');
      fuente.onopen = () => {
        enLinea = true;
        vigilar(SILENCIO_MAXIMO_MS);
      };
      fuente.addEventListener('latido', () => vigilar(SILENCIO_MAXIMO_MS));
      fuente.addEventListener('pantalla', ({ data }: MessageEvent<string>) => {
        vigilar(SILENCIO_MAXIMO_MS);
        setPantalla(JSON.parse(data) as Pantalla);
      });
      fuente.onerror = () => {
        // El navegador no siempre reintenta solo: lo hace el vigilante.
        fuente?.close();
        enLinea = false;
        enviar({ tipo: 'pedir-pantalla' });
        vigilar(REINTENTO_MS);
      };
      vigilar(SILENCIO_MAXIMO_MS);
    };
    const vigilar = (ms: number) => {
      clearTimeout(vigilante);
      vigilante = setTimeout(() => {
        enLinea = false;
        conectar();
      }, ms);
    };

    canal.onmessage = ({ data }: MessageEvent<Mensaje>) => {
      // Con servidor manda el servidor; así no llegan dos versiones en distinto orden.
      if (data.tipo === 'pantalla' && !enLinea) setPantalla(data.pantalla);
      else if (data.tipo === 'hay-proyector') enviar({ tipo: 'proyector-presente' });
    };
    const alCerrar = () => enviar({ tipo: 'proyector-cerrado' });
    window.addEventListener('pagehide', alCerrar);
    enviar({ tipo: 'proyector-presente' });
    conectar();

    return () => {
      window.removeEventListener('pagehide', alCerrar);
      clearTimeout(vigilante);
      fuente?.close();
      canal.close();
    };
  }, []);

  return pantalla;
}
