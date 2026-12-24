'use client';

import { useEffect, useState } from 'react';
import { abrirCanal, type EstadoEnVivo, type Mensaje } from '@/maqueta/canal';
import { fondoInicial } from '@/maqueta/fondos';
import { Escena } from '@/maqueta/escena';

export default function Proyector() {
  const [estado, setEstado] = useState<EstadoEnVivo>({
    lineas: [],
    fondo: fondoInicial,
    negro: false,
    logo: true,
  });

  useEffect(() => {
    const canal = abrirCanal();
    const enviar = (mensaje: Mensaje) => canal.postMessage(mensaje);
    const alCerrar = () => enviar({ tipo: 'proyector-cerrado' });

    canal.onmessage = ({ data }: MessageEvent<Mensaje>) => {
      if (data.tipo === 'estado') setEstado(data.estado);
      else if (data.tipo === 'hay-proyector') enviar({ tipo: 'proyector-presente' });
    };
    enviar({ tipo: 'pedir-estado' });
    enviar({ tipo: 'proyector-presente' });
    window.addEventListener('pagehide', alCerrar);

    return () => {
      window.removeEventListener('pagehide', alCerrar);
      canal.close();
    };
  }, []);

  return (
    <main
      title="Clic para pantalla completa"
      onClick={() => void document.documentElement.requestFullscreen()}
    >
      <Escena {...estado} animado className="h-dvh w-full" />
    </main>
  );
}
