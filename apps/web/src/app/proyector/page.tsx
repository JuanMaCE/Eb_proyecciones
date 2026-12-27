'use client';

import { useEffect, useState } from 'react';
import { fondoInicial } from '@/maqueta/fondos';
import { Escena } from '@/maqueta/escena';
import { useFondos } from '@/maqueta/use-fondos';
import { usePantalla } from '@/maqueta/use-pantalla';

export default function Proyector() {
  const pantalla = usePantalla();
  const { fondos, cargar } = useFondos();
  const [anterior, setAnterior] = useState(fondoInicial);

  const id = pantalla?.fondoId;
  const elegido = fondos.find((f) => f.id === id);
  // Un fondo agregado después de abrir el proyector: se busca sin quitar el que se ve.
  useEffect(() => {
    if (elegido) setAnterior(elegido);
    else if (id) void cargar();
  }, [id, elegido?.id]);

  return (
    <main
      title="Clic para pantalla completa"
      onClick={() => void document.documentElement.requestFullscreen()}
    >
      <Escena
        lineas={pantalla?.sinLetra ? [] : (pantalla?.contenido?.lineas ?? [])}
        pie={pantalla?.contenido?.pie}
        fondo={elegido ?? anterior}
        negro={pantalla?.negro ?? false}
        logo={pantalla?.logo ?? true}
        animado
        className="h-dvh w-full"
      />
    </main>
  );
}
