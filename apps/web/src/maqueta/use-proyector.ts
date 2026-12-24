import { useEffect, useRef, useState } from 'react';
import { abrirCanal, type EstadoEnVivo, type Mensaje } from './canal';

/** Envía el estado al proyector y dice si hay uno abierto. */
export function useProyector({ lineas, fondo, negro, logo }: EstadoEnVivo): boolean {
  const [conectado, setConectado] = useState(false);
  const canal = useRef<BroadcastChannel | null>(null);
  const estado = useRef<EstadoEnVivo>({ lineas, fondo, negro, logo });

  useEffect(() => {
    const abierto = abrirCanal();
    canal.current = abierto;
    let respondio = false;

    abierto.onmessage = ({ data }: MessageEvent<Mensaje>) => {
      if (data.tipo === 'pedir-estado') {
        abierto.postMessage({ tipo: 'estado', estado: estado.current } satisfies Mensaje);
      } else if (data.tipo === 'proyector-presente') {
        respondio = true;
        setConectado(true);
      } else if (data.tipo === 'proyector-cerrado') {
        respondio = false;
        setConectado(false);
      }
    };

    const preguntar = () => abierto.postMessage({ tipo: 'hay-proyector' } satisfies Mensaje);
    preguntar();
    const intervalo = setInterval(() => {
      if (!respondio) setConectado(false);
      respondio = false;
      preguntar();
    }, 2000);

    return () => {
      clearInterval(intervalo);
      abierto.close();
    };
  }, []);

  // Las líneas se comparan por contenido: el arreglo puede ser nuevo en cada render.
  const texto = lineas.join('\n');
  useEffect(() => {
    estado.current = { lineas: texto ? texto.split('\n') : [], fondo, negro, logo };
    canal.current?.postMessage({ tipo: 'estado', estado: estado.current } satisfies Mensaje);
  }, [texto, fondo, negro, logo]);

  return conectado;
}
