'use client';

import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { buscarLibros, COLORES, type Libro, libroSeguro, type Pasaje } from './biblia';
import { botonPrincipal, botonSecundario } from './estilos';

type Paso = 'libro' | 'capitulo' | 'versiculo';

/** Agrega cifras solo mientras el número siga existiendo: Juan no acepta el capítulo 22. */
const numeroValido = (texto: string, maximo: number): string | null => {
  const cifras = texto.replace(/\D/g, '');
  return cifras === '' || (Number(cifras) >= 1 && Number(cifras) <= maximo) ? cifras : null;
};

/** Se abre al presionar una letra: libro, capítulo y versículo, avanzando solo. */
export function BuscadorDePasaje(props: {
  /** La tecla que lo abrió, que ya cuenta como primera letra. */
  inicial: string;
  alIr: (pasaje: Pasaje) => void;
  alCerrar: () => void;
}) {
  const [libro, setLibro] = useState<Libro | null>(() => libroSeguro(props.inicial));
  const [texto, setTexto] = useState(libro?.nombre ?? props.inicial);
  const [capitulo, setCapitulo] = useState('');
  const [versiculo, setVersiculo] = useState('');
  const [paso, setPaso] = useState<Paso>(libro ? 'capitulo' : 'libro');
  const dialogo = useRef<HTMLDialogElement>(null);
  const campos = useRef<Partial<Record<Paso, HTMLInputElement | null>>>({});

  const encontrados = buscarLibros(texto);
  const capitulos = libro?.versiculos.length ?? 0;
  const versiculos = libro?.versiculos[Number(capitulo) - 1] ?? 0;

  useEffect(() => {
    if (!dialogo.current?.open) dialogo.current?.showModal();
    const campo = campos.current[paso];
    campo?.focus();
    campo?.setSelectionRange(campo.value.length, campo.value.length);
  }, [paso]);

  const elegirLibro = (elegido: Libro) => {
    setLibro(elegido);
    setTexto(elegido.nombre);
    setPaso('capitulo');
  };
  const escribirLibro = (nuevo: string) => {
    setCapitulo('');
    setVersiculo('');
    // Al borrar no se autocompleta: volvería a escribir lo que se está quitando.
    const hallado = nuevo.length > texto.length ? libroSeguro(nuevo) : null;
    if (hallado) elegirLibro(hallado);
    else {
      setLibro(null);
      setTexto(nuevo);
    }
  };
  const escribirCapitulo = (nuevo: string) => {
    const valido = numeroValido(nuevo, capitulos);
    if (valido === null) return;
    setCapitulo(valido);
    setVersiculo('');
    // Si ya no cabe otra cifra, el capítulo está completo. Un espacio o ":" también lo cierra.
    const completo = Number(valido) * 10 > capitulos && valido.length > capitulo.length;
    if (valido && (completo || /[ :.,-]$/.test(nuevo))) setPaso('versiculo');
  };
  const escribirVersiculo = (nuevo: string) => {
    const valido = numeroValido(nuevo, versiculos);
    if (valido !== null) setVersiculo(valido);
  };
  const continuar = () => {
    if (paso === 'libro') {
      if (encontrados[0]) elegirLibro(encontrados[0]);
    } else if (paso === 'capitulo' && capitulo) setPaso('versiculo');
    else if (libro) {
      props.alIr({
        libro,
        capitulo: Number(capitulo || 1),
        versiculo: versiculo ? Number(versiculo) : undefined,
      });
      dialogo.current?.close();
    }
  };

  const campo = (cual: Paso) => ({
    ref: (nodo: HTMLInputElement | null) => {
      campos.current[cual] = nodo;
    },
    activo: paso === cual,
    alEnfocar: () => setPaso(cual),
  });

  return (
    <dialog
      ref={dialogo}
      aria-label="Buscar un pasaje"
      onClose={props.alCerrar}
      style={{ '--grupo': libro ? COLORES[libro.grupo] : 'var(--color-relieve)' } as CSSProperties}
      className="ventana-animada m-auto w-full max-w-4xl overflow-hidden rounded-xl border border-relieve bg-panel text-tinta shadow-2xl shadow-black/60 backdrop:bg-barra/80"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          continuar();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Backspace' && e.target instanceof HTMLInputElement && !e.target.value) {
            // Con el campo vacío, borrar regresa al paso anterior.
            e.preventDefault();
            if (paso === 'versiculo') setPaso('capitulo');
            else if (paso === 'capitulo') setPaso('libro');
          } else if (e.key === 'Tab' && !e.shiftKey && paso !== 'versiculo') {
            e.preventDefault();
            continuar();
          }
        }}
      >
        <div className="grid gap-px bg-costura sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <Campo titulo="Libro" valor={texto} alEscribir={escribirLibro} {...campo('libro')} />
          <Campo
            titulo="Capítulo"
            numerico
            bloqueado={!libro}
            valor={capitulo}
            alEscribir={escribirCapitulo}
            {...campo('capitulo')}
          />
          <Campo
            titulo="Versículo"
            numerico
            bloqueado={!capitulo}
            valor={versiculo}
            alEscribir={escribirVersiculo}
            {...campo('versiculo')}
          />
        </div>

        <div className="h-52 overflow-y-auto bg-cabina p-5">
          {paso !== 'libro' ? (
            <p className="grid h-full place-content-center text-center text-lg text-tenue">
              {paso === 'capitulo'
                ? `${libro?.nombre} tiene ${capitulos} ${capitulos === 1 ? 'capítulo' : 'capítulos'}`
                : `${libro?.nombre} ${capitulo} tiene ${versiculos} versículos`}
            </p>
          ) : encontrados.length === 0 ? (
            <p className="grid h-full place-content-center text-center text-lg text-tenue">
              {texto.trim() ? `Ningún libro empieza con “${texto}”` : 'Escribe el nombre del libro'}
            </p>
          ) : (
            <ul aria-label="Libros encontrados" className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {encontrados.map((l, i) => (
                <li key={l.codigo}>
                  <button
                    type="button"
                    onClick={() => elegirLibro(l)}
                    style={{ backgroundColor: COLORES[l.grupo] }}
                    className={`flex h-11 w-full items-center gap-2 rounded-sm px-3 text-left font-semibold text-white transition-[filter] duration-100 hover:brightness-125 ${
                      i === 0 ? 'ring-2 ring-tinta' : ''
                    }`}
                  >
                    <span className="min-w-0 flex-1 truncate">{l.nombre}</span>
                    {i === 0 && <kbd>Enter</kbd>}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 bg-barra px-5 py-3">
          <button
            type="button"
            onClick={() => dialogo.current?.close()}
            className={`${botonSecundario} flex items-center gap-2.5 font-semibold`}
          >
            Cancelar <kbd>Esc</kbd>
          </button>
          {/* También hace que Enter funcione: sin él, un formulario de varios campos no se envía. */}
          <button
            type="submit"
            disabled={paso === 'libro' && encontrados.length === 0}
            className={`${botonPrincipal} flex items-center gap-2.5 font-semibold`}
          >
            {paso === 'libro'
              ? 'Elegir libro'
              : paso === 'capitulo' && capitulo
                ? 'Seguir al versículo'
                : `Abrir ${libro?.nombre} ${capitulo || 1}${versiculo && `:${versiculo}`}`}{' '}
            <kbd>Enter</kbd>
          </button>
        </div>
      </form>
    </dialog>
  );
}

function Campo(props: {
  titulo: string;
  valor: string;
  activo: boolean;
  bloqueado?: boolean;
  numerico?: boolean;
  ref: (nodo: HTMLInputElement | null) => void;
  alEscribir: (texto: string) => void;
  alEnfocar: () => void;
}) {
  return (
    <label
      className={`block px-6 py-5 transition-colors duration-150 ${props.activo ? 'bg-(--grupo)' : 'bg-panel'}`}
    >
      <span
        className={`block text-sm font-semibold ${props.activo ? 'text-white' : 'text-tenue'}`}
      >
        {props.titulo}
      </span>
      <input
        ref={props.ref}
        value={props.valor}
        disabled={props.bloqueado}
        inputMode={props.numerico ? 'numeric' : 'text'}
        autoComplete="off"
        spellCheck={false}
        onFocus={props.alEnfocar}
        onChange={(e) => props.alEscribir(e.target.value)}
        className="mt-1 h-14 w-full bg-transparent text-[2.5rem] leading-none font-semibold text-white caret-vivo outline-none"
      />
    </label>
  );
}
