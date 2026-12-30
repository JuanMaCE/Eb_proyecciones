'use client';

import { type CSSProperties, useEffect, useRef, useState } from 'react';
import {
  COLORES,
  etiquetaDe,
  HISTORIAL_DE_EJEMPLO,
  interpretarPasaje,
  LIBROS,
  type Pasaje,
} from './biblia';
import { BuscadorDePasaje } from './buscador-de-pasaje';
import { botonSecundario, entrada } from './estilos';
import { Icono, TRAZOS } from './iconos';
import type { useBiblia } from './use-biblia';

type Biblia = ReturnType<typeof useBiblia>;

/** Panel izquierdo: el texto del capítulo. Cada zona tiene su propio azul, de más vivo a más oscuro. */
export function PanelDelCapitulo({ biblia }: { biblia: Biblia }) {
  const { diapositivas, elegida, version, libro, capitulo } = biblia;
  const marcada = useRef<HTMLButtonElement>(null);
  const lista = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (marcada.current) marcada.current.scrollIntoView({ block: 'nearest' });
    else lista.current?.scrollTo(0, 0);
  }, [libro, capitulo, version, elegida?.versiculo, elegida?.parte]);

  return (
    <aside
      aria-label="Texto del capítulo"
      className="flex min-h-0 flex-col bg-panel"
    >
      <h2 className="flex items-baseline justify-between gap-3 bg-linear-to-br from-[#264d98] to-[#193671] px-5 py-4 text-[1.625rem] text-white shadow-filo leading-8 font-semibold tracking-tight">
        <span className="min-w-0">{libro?.nombre}</span>
        <span className="font-light text-celeste tabular-nums">{capitulo}</span>
      </h2>
      <div
        role="group"
        aria-label="Versión"
        className="flex flex-wrap gap-x-5 bg-[#142d60] px-5"
      >
        {biblia.versiones.map((v) => (
          <button
            key={v.id}
            type="button"
            title={v.origen === 'api' ? `${v.nombre}. Necesita internet la primera vez` : v.nombre}
            aria-pressed={v === version}
            onClick={() => biblia.cambiarVersion(v)}
            className="h-10 border-y-2 border-transparent text-sm font-semibold text-celeste transition-colors duration-150 hover:text-white aria-pressed:border-b-celeste aria-pressed:text-white"
          >
            {etiquetaDe(v)}
          </button>
        ))}
      </div>

      <ol
        ref={lista}
        // La franja de los números llega hasta abajo aunque el capítulo sea corto.
        className="max-h-[60dvh] min-h-0 flex-1 overflow-y-auto bg-linear-to-r from-lateral from-[3.75rem] to-transparent to-[3.75rem] lg:max-h-none"
      >
        {diapositivas.length === 0 && (
          <li className="py-4 pr-5 pl-[4.75rem] text-sm text-tenue">
            {biblia.error ? (
              <div role="alert">
                <p className="text-tinta">{biblia.error}</p>
                <button
                  type="button"
                  onClick={biblia.reintentar}
                  className={`${botonSecundario} mt-3`}
                >
                  Reintentar
                </button>
              </div>
            ) : (
              <p role="status">Cargando el capítulo…</p>
            )}
          </li>
        )}
        {diapositivas.map((d, i) => {
          const esta = elegida?.versiculo === d.versiculo && elegida.parte === d.parte;
          return (
            <li key={`${d.versiculo}-${d.parte}`} className="border-b border-cabina/70">
              <button
                ref={esta ? marcada : null}
                type="button"
                aria-pressed={esta}
                onClick={() => biblia.elegir(i)}
                className="group flex w-full text-left text-base leading-normal text-tinta/85 -outline-offset-2 transition-colors duration-150 hover:bg-relieve/40 hover:text-tinta aria-pressed:bg-barra aria-pressed:text-white"
              >
                <span
                  className={`${d.hasta > d.versiculo ? 'text-base' : 'text-xl'} w-[3.75rem] shrink-0 py-3 text-center leading-6 text-celeste tabular-nums group-aria-pressed:font-bold group-aria-pressed:text-vivo`}
                >
                  {d.versiculo}
                  {d.hasta > d.versiculo && `-${d.hasta}`}
                </span>
                <span className="min-w-0 flex-1 px-4 py-3">
                  {d.parte > 0 && '…'}
                  {d.lineas.join(' ')}
                  {diapositivas[i + 1]?.versiculo === d.versiculo && '…'}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <p title={biblia.aviso} className="shrink-0 truncate bg-barra px-5 py-2 text-xs text-tenue">
        {biblia.aviso}
      </p>
    </aside>
  );
}

const celda =
  'grid min-w-0 place-items-center text-white -outline-offset-3 transition-[filter] duration-100 hover:brightness-125';

/** Centro: libros arriba; capítulos y versículos del libro elegido abajo, con su mismo color. */
export function SelectorDePasaje({ biblia, alCerrar }: { biblia: Biblia; alCerrar: () => void }) {
  const { libro, capitulo, diapositivas, elegida } = biblia;
  const color = libro ? COLORES[libro.grupo] : 'transparent';
  const [verHistorial, setVerHistorial] = useState(false);
  const irA = (p: Pasaje) => biblia.abrir(p.libro, p.capitulo, p.versiculo);

  return (
    <main className="flex min-h-0 flex-col bg-cabina">
      <div className="flex items-center gap-3 border-b border-costura bg-cabecera px-5 py-3">
        <h1 className="text-xl font-bold">Biblia</h1>
        <IrAPasaje alIr={irA} />
        <button
          type="button"
          aria-expanded={verHistorial}
          onClick={() => setVerHistorial(!verHistorial)}
          className="flex h-9 items-center gap-2 rounded-md px-3 text-sm font-semibold text-tenue transition-colors duration-150 hover:bg-relieve hover:text-tinta aria-expanded:bg-relieve aria-expanded:text-tinta"
        >
          <Icono trazo={TRAZOS.historial} className="size-4" />
          <span className="max-xl:sr-only">Historial</span>
        </button>
        <button
          type="button"
          aria-label="Cerrar la Biblia"
          title="Cerrar (Esc)"
          onClick={alCerrar}
          className="rounded-md p-2.5 text-tenue transition-colors duration-150 hover:bg-relieve hover:text-tinta"
        >
          <Icono trazo={TRAZOS.cerrar} className="size-4" />
        </button>
      </div>

      {verHistorial && (
        <ol
          aria-label="Versículos mostrados, del más reciente al más antiguo"
          className="flex shrink-0 gap-px overflow-x-auto border-b border-costura bg-barra"
        >
          {HISTORIAL_DE_EJEMPLO.map((p) => (
            <li key={`${p.libro.codigo}-${p.capitulo}-${p.versiculo}`} className="shrink-0">
              <button
                type="button"
                onClick={() => irA(p)}
                className="min-w-24 bg-panel px-4 py-2 text-center -outline-offset-2 transition-colors duration-150 hover:bg-relieve"
              >
                <span className="block text-xs text-tenue">{p.libro.nombre}</span>
                <span className="block leading-5 font-semibold tabular-nums">
                  {p.capitulo}:{p.versiculo}
                </span>
              </button>
            </li>
          ))}
        </ol>
      )}
      {biblia.buscando !== null && (
        <BuscadorDePasaje
          inicial={biblia.buscando}
          alIr={irA}
          alCerrar={() => biblia.buscar(null)}
        />
      )}

      <div
        role="group"
        aria-label="Libros"
        className="grid shrink-0 grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-px bg-costura lg:auto-rows-[clamp(2.75rem,7.4dvh,4.75rem)] lg:grid-cols-11"
      >
        {LIBROS.map((l) => (
          <button
            key={l.codigo}
            type="button"
            title={l.nombre}
            aria-label={l.nombre}
            aria-pressed={l === libro}
            onClick={() => biblia.abrir(l, 1)}
            style={{ '--grupo': COLORES[l.grupo] } as CSSProperties}
            className={`${celda} content-center bg-(--grupo) px-1 py-1.5 aria-pressed:bg-[color-mix(in_oklab,var(--grupo),black_45%)]`}
          >
            <span className="text-xl leading-6 font-semibold">{l.abreviatura}</span>
            <span className="w-full truncate text-center text-[0.6875rem] leading-4 font-medium lg:max-xl:hidden">
              {l.nombre}
            </span>
          </button>
        ))}
      </div>

      <div
        style={{ '--grupo': color } as CSSProperties}
        className="mt-1.5 grid min-h-0 flex-1 gap-1.5 lg:grid-cols-2"
      >
        <Numeros
          titulo="Capítulos"
          cantidad={libro?.versiculos.length ?? 0}
          elegido={capitulo}
          clase="bg-(--grupo) aria-pressed:bg-[color-mix(in_oklab,var(--grupo),black_45%)]"
          alElegir={(n) => libro && biblia.abrir(libro, n)}
        />
        <Numeros
          titulo="Versículos"
          cantidad={diapositivas.at(-1)?.hasta ?? libro?.versiculos[capitulo - 1] ?? 0}
          elegido={elegida?.versiculo}
          clase="bg-[color-mix(in_oklab,var(--grupo),white_14%)] aria-pressed:bg-[color-mix(in_oklab,var(--grupo),black_60%)] aria-pressed:text-vivo"
          alElegir={(n) => libro && biblia.abrir(libro, capitulo, n)}
        />
      </div>
    </main>
  );
}

/** Ancho entre alto del espacio de los números en una pantalla de escritorio. */
const PROPORCION = 1.4;

/** Columnas con las que las celdas quedan algo más anchas que altas y sobra poco espacio. */
function columnasPara(cantidad: number): number {
  let mejor = 1;
  let menorCosto = Number.POSITIVE_INFINITY;
  for (let columnas = 1; columnas <= cantidad; columnas++) {
    const filas = Math.ceil(cantidad / columnas);
    const forma = Math.abs(Math.log((PROPORCION * filas) / columnas / 1.3));
    const vacias = 1 - cantidad / (columnas * filas);
    if (forma + vacias < menorCosto) [mejor, menorCosto] = [columnas, forma + vacias];
  }
  return mejor;
}

/** Los números llenan siempre todo el espacio: uno solo lo ocupa completo. */
function Numeros(props: {
  titulo: string;
  cantidad: number;
  elegido: number | undefined;
  clase: string;
  alElegir: (numero: number) => void;
}) {
  const columnas = columnasPara(props.cantidad);
  const filas = Math.ceil(props.cantidad / columnas);
  const sobran = columnas * filas - props.cantidad;

  return (
    <section aria-label={props.titulo} className="flex min-h-0 flex-col">
      <h2 className="flex h-8 shrink-0 items-center justify-between bg-cabecera px-3 text-[0.8125rem] font-semibold text-celeste">
        {props.titulo}
        <span className="font-medium text-tenue tabular-nums">{props.cantidad}</span>
      </h2>
      <div className="min-h-0 flex-1 lg:[container-type:size]">
        <div
          style={
            {
              '--columnas': columnas,
              '--filas': filas,
              '--letra': `clamp(0.8125rem, min(${42 / columnas}cqw, ${50 / filas}cqh), 2.25rem)`,
            } as CSSProperties
          }
          className="grid auto-rows-[2.75rem] grid-cols-[repeat(auto-fill,minmax(3rem,1fr))] gap-px text-lg lg:h-full lg:auto-rows-auto lg:grid-cols-[repeat(var(--columnas),minmax(0,1fr))] lg:grid-rows-[repeat(var(--filas),minmax(0,1fr))] lg:text-(length:--letra)"
        >
          {Array.from({ length: props.cantidad }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              aria-label={`${props.titulo.slice(0, -1)} ${n}`}
              aria-pressed={n === props.elegido}
              onClick={() => props.alElegir(n)}
              className={`${celda} ${props.clase} leading-none font-semibold tabular-nums`}
            >
              {n}
            </button>
          ))}
          {sobran > 0 && (
            <span
              aria-hidden
              style={{ gridColumn: `span ${sobran}` }}
              className={`${props.clase} hidden lg:block`}
            />
          )}
        </div>
      </div>
    </section>
  );
}

/** Lo más rápido cuando el predicador dice la cita: "jn 3 16" y Enter. */
function IrAPasaje({ alIr }: { alIr: (pasaje: Pasaje) => void }) {
  const [texto, setTexto] = useState('');
  const pasaje = texto.trim() ? interpretarPasaje(texto) : null;

  return (
    <form
      className="relative min-w-0 flex-1"
      onSubmit={(e) => {
        e.preventDefault();
        if (!pasaje) return;
        alIr(pasaje);
        setTexto('');
        // Al soltar el campo, las flechas pasan los versículos.
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      }}
    >
      <Icono
        trazo={TRAZOS.buscar}
        className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-tenue"
      />
      <input
        data-buscar
        aria-label="Ir a un pasaje"
        aria-describedby="ayuda-pasaje"
        placeholder="Escribe una cita, como jn 3 16"
        autoComplete="off"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        className={`${entrada} h-9 w-full min-w-0 pr-16 pl-8 xl:pr-56 text-sm`}
      />
      <span
        id="ayuda-pasaje"
        aria-live="polite"
        className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-tenue"
      >
        {!texto.trim() ? (
          <kbd>Ctrl+F</kbd>
        ) : !pasaje ? (
          'No existe esa cita'
        ) : pasaje.versiculo ? (
          `Enter: ${pasaje.libro.nombre} ${pasaje.capitulo}:${pasaje.versiculo}`
        ) : (
          `Enter: ${pasaje.libro.nombre} ${pasaje.capitulo}`
        )}
      </span>
    </form>
  );
}
