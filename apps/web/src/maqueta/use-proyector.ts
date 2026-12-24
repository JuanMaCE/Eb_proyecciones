import { useEffect, useRef, useState } from 'react';
import { abrirCanal, type Mensaje, type Pantalla } from './canal';
import { enviarJson, pedir } from './pedir';

const CADA_MS = 2000;

/**
 * Publica lo que ve el público y, al abrir el operador, recupera lo que ya estaba en pantalla.
 * No envía nada hasta que algo cambie: abrir el operador no debe alterar la proyección.
 */
export function useProyector(pantalla: Pantalla, alRecuperar: (guardada: Pantalla) => void) {
  const [enEstaPc, setEnEstaPc] = useState(false);
  const [enLaRed, setEnLaRed] = useState(false);
  const [sinServidor, setSinServidor] = useState(false);

  const texto = JSON.stringify(pantalla);
  const inicial = useRef(texto);
  const canal = useRef<BroadcastChannel | null>(null);
  /** Lo que debería verse. null mientras el operador no haya tocado nada. */
  const deseada = useRef<string | null>(null);
  const confirmada = useRef<string | null>(null);
  const consultado = useRef(false);
  const enviando = useRef(false);
  const recuperar = useRef(alRecuperar);
  recuperar.current = alRecuperar;

  /** De una en una y siempre la más reciente: las intermedias ya no importan. */
  const enviar = async () => {
    if (enviando.current || !consultado.current) return;
    enviando.current = true;
    try {
      while (deseada.current !== null && deseada.current !== confirmada.current) {
        const actual = deseada.current;
        await enviarJson('/api/pantalla', 'PUT', JSON.parse(actual));
        confirmada.current = actual;
      }
      setSinServidor(false);
    } catch {
      // La siguiente consulta lo intenta otra vez.
      setSinServidor(true);
    } finally {
      enviando.current = false;
    }
  };

  useEffect(() => {
    let cerrado = false;
    let espera: ReturnType<typeof setTimeout>;

    const consultar = async () => {
      try {
        const respuesta = await pedir('/api/pantalla', { signal: AbortSignal.timeout(4000) });
        const { pantalla: guardada, proyectores } = (await respuesta.json()) as {
          pantalla: Pantalla | null;
          proyectores: number;
        };
        if (cerrado) return;
        setEnLaRed(proyectores > 0);
        setSinServidor(false);
        if (!consultado.current) {
          consultado.current = true;
          // Si el operador ya eligió algo mientras tanto, manda lo que eligió.
          if (guardada && deseada.current === null) recuperar.current(guardada);
        } else if (!guardada) {
          // La API se reinició y olvidó la pantalla.
          confirmada.current = null;
        }
        void enviar();
      } catch {
        if (cerrado) return;
        setEnLaRed(false);
        setSinServidor(true);
      }
      espera = setTimeout(() => void consultar(), CADA_MS);
    };
    void consultar();

    return () => {
      cerrado = true;
      clearTimeout(espera);
    };
  }, []);

  useEffect(() => {
    const abierto = abrirCanal();
    canal.current = abierto;
    let respondio = false;

    abierto.onmessage = ({ data }: MessageEvent<Mensaje>) => {
      if (data.tipo === 'pedir-pantalla' && deseada.current !== null) {
        const mensaje: Mensaje = { tipo: 'pantalla', pantalla: JSON.parse(deseada.current) };
        abierto.postMessage(mensaje);
      } else if (data.tipo === 'proyector-presente') {
        respondio = true;
        setEnEstaPc(true);
      } else if (data.tipo === 'proyector-cerrado') {
        respondio = false;
        setEnEstaPc(false);
      }
    };

    const preguntar = () => abierto.postMessage({ tipo: 'hay-proyector' } satisfies Mensaje);
    preguntar();
    const intervalo = setInterval(() => {
      if (!respondio) setEnEstaPc(false);
      respondio = false;
      preguntar();
    }, CADA_MS);

    return () => {
      clearInterval(intervalo);
      abierto.close();
    };
  }, []);

  useEffect(() => {
    if (deseada.current === null && texto === inicial.current) return;
    deseada.current = texto;
    const mensaje: Mensaje = { tipo: 'pantalla', pantalla: JSON.parse(texto) };
    canal.current?.postMessage(mensaje);
    void enviar();
  }, [texto]);

  return { conectado: enEstaPc || enLaRed, sinServidor };
}
