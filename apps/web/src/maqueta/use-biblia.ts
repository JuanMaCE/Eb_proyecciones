import { useEffect, useMemo, useState } from 'react';
import { type Capitulo, diapositivasDe, type Libro, LIBROS, type Version } from './biblia';
import type { Contenido, OrigenDeVersiculo } from './canal';
import { pedir } from './pedir';

const ESPERA_MS = 12_000;

const leer = async <T>(ruta: string): Promise<T> =>
  (await (await pedir(ruta, { signal: AbortSignal.timeout(ESPERA_MS) })).json()) as T;

const mensajeDe = (error: unknown): string =>
  error instanceof Error && error.name === 'Error' ? error.message : 'El servidor no responde';

/** El versículo elegido es el que ve el público; abrir un capítulo no cambia la pantalla. */
export function useBiblia() {
  const [versiones, setVersiones] = useState<Version[]>([]);
  const [versionId, setVersionId] = useState('');
  const [libro, setLibro] = useState<Libro | undefined>(LIBROS[0]);
  const [capitulo, setCapitulo] = useState(1);
  /** Se guarda el versículo y no su posición: así se conserva al cambiar de versión. */
  const [marca, setMarca] = useState<{ versiculo: number; parte: number } | null>(null);
  /** Lo ya leído, para volver a un capítulo sin esperar. */
  const [leidos, setLeidos] = useState<Record<string, Capitulo>>({});
  const [error, setError] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);
  /** Tecla que abrió el buscador, o null si está cerrado. */
  const [buscando, setBuscando] = useState<string | null>(null);

  const version = versiones.find((v) => v.id === versionId) ?? versiones[0];
  const ruta = version && libro && `/api/biblia/${version.id}/${libro.codigo}/${capitulo}`;
  const leido = ruta ? leidos[ruta] : undefined;
  const diapositivas = useMemo(() => diapositivasDe(leido?.versiculos ?? []), [leido]);
  const indice = marca
    ? diapositivas.findIndex(
        (d) =>
          d.versiculo <= marca.versiculo && marca.versiculo <= d.hasta && d.parte === marca.parte,
      )
    : -1;

  useEffect(() => {
    if (versiones.length > 0) return;
    let vigente = true;
    setError(null);
    leer<Version[]>('/api/biblia/versiones').then(
      (todas) => {
        if (vigente) setVersiones(todas);
      },
      (e: unknown) => vigente && setError(mensajeDe(e)),
    );
    return () => {
      vigente = false;
    };
  }, [intento]);

  useEffect(() => {
    if (!ruta || leido) return;
    // Al pasar rápido por varios capítulos, solo importa el último.
    let vigente = true;
    setError(null);
    leer<Capitulo>(ruta).then(
      (nuevo) => vigente && setLeidos((l) => ({ ...l, [ruta]: nuevo })),
      (e: unknown) => vigente && setError(mensajeDe(e)),
    );
    return () => {
      vigente = false;
    };
  }, [ruta, intento]);

  const elegida = diapositivas[indice];
  const proyectable = useMemo((): Contenido | null => {
    if (!elegida || !version || !libro || !leido) return null;
    const { versiculo, hasta, parte, lineas } = elegida;
    const numeros = hasta > versiculo ? `${versiculo}-${hasta}` : versiculo;
    return {
      origen: {
        tipo: 'versiculo',
        version: version.id,
        libro: libro.codigo,
        capitulo,
        versiculo,
        parte,
      },
      lineas,
      pie: { cita: `${libro.nombre} ${capitulo}:${numeros} · ${version.sigla}`, aviso: leido.aviso },
    };
  }, [elegida, version, libro, capitulo, leido]);

  const elegir = (i: number) => {
    const d = diapositivas[i];
    if (d) setMarca({ versiculo: d.versiculo, parte: d.parte });
  };

  return {
    versiones,
    version,
    libro,
    capitulo,
    diapositivas,
    aviso: leido?.aviso,
    /** Por qué no se pudo leer el capítulo. null si se leyó o sigue cargando. */
    error: leido ? null : error,
    reintentar: () => setIntento((i) => i + 1),
    elegida: elegida ?? null,
    /** Lo que sigue dentro del capítulo. */
    siguiente: elegida && diapositivas[indice + 1],
    /** El versículo elegido, listo para el público. null mientras no haya uno o esté cargando. */
    proyectable,
    /** Deja de marcarlo cuando otra cosa ocupa la pantalla. */
    soltar: () => setMarca(null),
    /** Vuelve a lo que estaba en pantalla antes de abrir el operador. */
    recuperar: (o: OrigenDeVersiculo) => {
      setVersionId(o.version);
      setLibro((actual) => LIBROS.find((l) => l.codigo === o.libro) ?? actual);
      setCapitulo(o.capitulo);
      setMarca({ versiculo: o.versiculo, parte: o.parte });
    },
    elegir,
    buscando,
    buscar: setBuscando,
    /** Pasa al versículo anterior o siguiente sin salir del capítulo. */
    mover: (paso: number) => {
      if (indice !== -1) elegir(Math.min(Math.max(indice + paso, 0), diapositivas.length - 1));
    },
    cambiarVersion: (nueva: Version) => {
      // Otra versión puede repartir el versículo en menos diapositivas.
      setMarca((m) => m && { ...m, parte: 0 });
      setVersionId(nueva.id);
    },
    abrir: (nuevo: Libro, numero: number, versiculo?: number) => {
      setLibro(nuevo);
      setCapitulo(numero);
      setMarca(versiculo ? { versiculo, parte: 0 } : null);
    },
  };
}
