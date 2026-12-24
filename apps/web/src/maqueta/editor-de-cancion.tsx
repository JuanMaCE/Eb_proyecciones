'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type InputHTMLAttributes, useEffect, useRef, useState } from 'react';
import { botonPrincipal, botonSecundario } from './estilos';
import { buscarFondo } from './fondos';
import { EditorDeLetra } from './editor-de-letra';
import { EliminarCancion } from './eliminar-cancion';
import { Escena } from './escena';
import { enviarJson } from './pedir';
import { useFondos } from './use-fondos';
import { ORDEN_DE_VOCES, VOCES } from './tonos';
import { interpretarLetra } from './interpretar-letra';

export interface CancionEditable {
  titulo: string;
  autor: string;
  invitados: string;
  tonos: string[];
  tonoMujer: string;
  tonoHombre: string;
  tempo: string;
  youtube: string;
  fondo: string;
  letra: string;
}

const VACIA: CancionEditable = {
  titulo: '',
  autor: '',
  invitados: '',
  tonos: [],
  tonoMujer: '',
  tonoHombre: '',
  tempo: '',
  youtube: '',
  fondo: '',
  letra: '',
};

const NOTAS = 'C C# Db D Eb E F F# Gb G G# Ab A Bb B'.split(' ');
const MAXIMO_DE_TONOS = 3;
const estiloCampo =
  'mt-1.5 w-full rounded-md border border-costura bg-barra/80 shadow-hundido px-3 py-2 text-base text-tinta placeholder:text-tenue/70 aria-invalid:border-aviso';

/** Los campos vacíos no se envían: la API los guarda como "sin dato". */
const paraGuardar = (c: CancionEditable) => ({
  titulo: c.titulo,
  autor: c.autor,
  coautores: c.invitados
    .split(',')
    .map((n) => n.trim())
    .filter(Boolean),
  letra: c.letra,
  tonos: c.tonos,
  tonoMujer: c.tonoMujer || undefined,
  tonoHombre: c.tonoHombre || undefined,
  tempo: c.tempo ? Number(c.tempo) : undefined,
  youtube: c.youtube.trim() || undefined,
  fondo: c.fondo || undefined,
});

/** Con id edita esa canción; sin id crea una nueva. */
export function EditorDeCancion({ id, inicial }: { id?: string; inicial?: CancionEditable }) {
  const router = useRouter();
  const [cancion, setCancion] = useState(inicial ?? VACIA);
  const [lineaDelCursor, setLineaDelCursor] = useState(-1);
  const [intento, setIntento] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [rechazo, setRechazo] = useState<string | null>(null);
  const letra = useRef<HTMLTextAreaElement>(null);
  const activa = useRef<HTMLButtonElement>(null);

  const { bloques, error } = interpretarLetra(cancion.letra);
  const total = bloques.reduce((n, b) => n + b.diapositivas.length, 0);
  const { fondos } = useFondos();
  const fondo = buscarFondo(fondos, cancion.fondo);
  const cambiar = (campo: Exclude<keyof CancionEditable, 'tonos'>) => (valor: string) => {
    setRechazo(null);
    setCancion((c) => ({ ...c, [campo]: valor }));
  };

  /** Elegir "Sin tono" quita ese y acerca los siguientes. */
  const cambiarTono = (posicion: number, valor: string) => {
    setRechazo(null);
    setCancion((c) => {
      const tonos = [...c.tonos];
      tonos[posicion] = valor;
      return { ...c, tonos: tonos.filter(Boolean) };
    });
  };

  const falta = !cancion.titulo.trim()
    ? 'Falta el título.'
    : !cancion.autor.trim()
      ? 'Falta el autor.'
      : total === 0
        ? 'Falta la letra.'
        : error;

  const aviso = (intento && falta) || rechazo;

  const guardar = async () => {
    setIntento(true);
    if (falta || guardando) return;
    setGuardando(true);
    setRechazo(null);
    try {
      const cuerpo = paraGuardar(cancion);
      if (id) await enviarJson(`/api/canciones/${id}`, 'PUT', cuerpo);
      else await enviarJson('/api/canciones', 'POST', cuerpo);
      router.push('/operador');
    } catch (e) {
      setRechazo(e instanceof Error ? e.message : 'No se pudo guardar');
      setGuardando(false);
    }
  };

  useEffect(() => {
    activa.current?.scrollIntoView({ block: 'nearest' });
  }, [lineaDelCursor]);

  const irALinea = (linea: number) => {
    const inicio = cancion.letra.split('\n').slice(0, linea).join('\n').length + (linea ? 1 : 0);
    letra.current?.focus();
    letra.current?.setSelectionRange(inicio, inicio);
  };

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void guardar();
      }}
      className="cabina grid min-h-dvh gap-px bg-costura grid-cols-[minmax(0,1fr)] lg:h-dvh lg:grid-cols-[19rem_minmax(0,1fr)_21rem] lg:grid-rows-[auto_minmax(0,1fr)]"
    >
      <header className="flex flex-wrap items-center gap-x-5 gap-y-3 bg-barra px-4 py-2 lg:col-span-3">
        <img src="/logo.png" alt="En Bendición, iglesia cristiana" className="ml-3 h-12" />
        <h1 className="text-xl font-bold tracking-tight">
          {inicial ? 'Editar canción' : 'Nueva canción'}
        </h1>
        <div className="ml-auto flex flex-wrap items-center gap-3 font-semibold">
          {aviso && (
            <p role="alert" className="text-sm font-medium text-aviso">
              {aviso}
            </p>
          )}
          <Link href="/operador" className={`${botonSecundario} hover:bg-relieve`}>
            Volver
          </Link>
          <button type="submit" disabled={guardando} className={botonPrincipal}>
            {guardando ? 'Guardando…' : 'Guardar canción'}
          </button>
        </div>
      </header>

      <aside className="space-y-4 bg-panel p-4 lg:overflow-y-auto">
        <Campo
          etiqueta="Título"
          valor={cancion.titulo}
          alCambiar={cambiar('titulo')}
          aria-invalid={intento && !cancion.titulo.trim()}
          autoFocus={!inicial}
        />
        <Campo
          etiqueta="Autor de la versión"
          valor={cancion.autor}
          alCambiar={cambiar('autor')}
          aria-invalid={intento && !cancion.autor.trim()}
        />
        <Campo
          etiqueta="Invitados"
          valor={cancion.invitados}
          alCambiar={cambiar('invitados')}
          placeholder="Separados por comas"
        />
        <fieldset>
          <legend className="text-sm text-tenue">Tonos, en el orden en que suenan</legend>
          <div className="grid grid-cols-3 gap-2">
            {/* Siempre queda un campo libre para agregar otro, hasta el máximo. */}
            {[...cancion.tonos, ''].slice(0, MAXIMO_DE_TONOS).map((tono, n) => (
              <select
                key={n}
                aria-label={`Tono ${n + 1}`}
                value={tono}
                onChange={(e) => cambiarTono(n, e.target.value)}
                className={`${estiloCampo}`}
              >
                <option value="">{n === 0 || tono ? 'Sin tono' : 'Otro'}</option>
                <OpcionesDeTono
                  bloqueada={(opcion) => opcion !== tono && cancion.tonos.includes(opcion)}
                />
              </select>
            ))}
          </div>
        </fieldset>
        <div className="grid grid-cols-2 gap-2">
          {ORDEN_DE_VOCES.map((campo) => (
            <label key={campo} className="block text-sm text-tenue">
              <span className={VOCES[campo].color}>Tono {VOCES[campo].nombre.toLowerCase()}</span>
              <select
                value={cancion[campo]}
                onChange={(e) => cambiar(campo)(e.target.value)}
                className={estiloCampo}
              >
                <option value="">Sin tono</option>
                <OpcionesDeTono />
              </select>
            </label>
          ))}
        </div>
        <Campo
          etiqueta="Tempo"
          valor={cancion.tempo}
          alCambiar={(v) => cambiar('tempo')(v.replace(/\D/g, '').slice(0, 3))}
          inputMode="numeric"
          placeholder="BPM"
        />
        <Campo
          etiqueta="Enlace de YouTube"
          type="url"
          valor={cancion.youtube}
          alCambiar={cambiar('youtube')}
        />
        <fieldset>
          <legend className="mb-1.5 text-sm text-tenue">Fondo</legend>
          <div className="-m-1 grid max-h-44 grid-cols-4 gap-2 overflow-y-auto p-1">
            {fondos.map((f) => (
              <button
                key={f.nombre}
                type="button"
                title={f.nombre}
                aria-label={f.nombre}
                aria-pressed={cancion.fondo === f.id}
                onClick={() => cambiar('fondo')(cancion.fondo === f.id ? '' : f.id)}
                className="overflow-hidden rounded-sm aria-pressed:ring-2 aria-pressed:ring-tinta"
              >
                <Escena lineas={[]} fondo={f} className="aspect-video" />
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-sm text-tenue">
            {fondos.find((f) => f.id === cancion.fondo)?.nombre ?? 'Usará el que esté en pantalla.'}
          </p>
        </fieldset>
        {id && inicial && <EliminarCancion id={id} titulo={inicial.titulo} />}
      </aside>

      <main className="flex min-h-0 flex-col bg-cabina">
        <EditorDeLetra
          ref={letra}
          texto={cancion.letra}
          bloques={bloques}
          error={cancion.letra.trim() ? error : null}
          alCambiar={cambiar('letra')}
          alMoverCursor={setLineaDelCursor}
        />
      </main>

      <aside aria-label="Vista previa" className="bg-lateral p-4 lg:overflow-y-auto">
        <h2 className="flex items-baseline justify-between font-semibold">
          Vista previa
          <span className="text-sm font-medium text-tenue">
            {total === 1 ? '1 diapositiva' : `${total} diapositivas`}
          </span>
        </h2>
        {total === 0 && (
          <p className="mt-3 text-tenue">Las diapositivas aparecerán aquí mientras escribes.</p>
        )}
        {bloques.map((b, n) => (
          <section key={n} className="mt-4">
            <h3 className="mb-1.5 text-sm font-semibold text-tenue">
              {b.nombre}
              {b.diapositivas.length === 0 &&
                bloques.slice(0, n).some((a) => a.nombre === b.nombre) && (
                  <span className="font-normal"> se repite</span>
                )}
            </h3>
            <div className="space-y-3">
              {b.diapositivas.map((d) => {
                const conCursor = lineaDelCursor >= d.desde && lineaDelCursor <= d.hasta;
                return (
                  <button
                    key={d.desde}
                    ref={conCursor ? activa : null}
                    type="button"
                    title="Ir a esta parte de la letra"
                    onClick={() => irALinea(d.desde)}
                    className={`block w-full scroll-m-10 overflow-hidden rounded-md ${
                      conCursor ? 'ring-3 ring-white' : 'hover:ring-2 hover:ring-tenue'
                    }`}
                  >
                    <Escena lineas={d.lineas} fondo={fondo} className="aspect-video" />
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </aside>
    </form>
  );
}

function OpcionesDeTono({ bloqueada }: { bloqueada?: (opcion: string) => boolean }) {
  return ['', 'm'].map((modo) => (
    <optgroup key={modo} label={modo ? 'Menores' : 'Mayores'}>
      {NOTAS.map((nota) => nota + modo).map((opcion) => (
        <option key={opcion} disabled={bloqueada?.(opcion)}>
          {opcion}
        </option>
      ))}
    </optgroup>
  ));
}

function Campo({
  etiqueta,
  valor,
  alCambiar,
  ...resto
}: {
  etiqueta: string;
  valor: string;
  alCambiar: (valor: string) => void;
} & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block text-sm text-tenue">
      {etiqueta}
      <input
        {...resto}
        value={valor}
        onChange={(e) => alCambiar(e.target.value)}
        className={estiloCampo}
      />
    </label>
  );
}
