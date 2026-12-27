'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { BuscadorDeFrase } from '@/maqueta/buscador-de-frase';
import { DialogoCorregir } from '@/maqueta/corregir';
import type { Contenido } from '@/maqueta/canal';
import { Creditos } from '@/maqueta/creditos';
import { type Cancion, type Diapositiva, fechaDeHoy, textoDeTonos } from '@/maqueta/datos';
import { botonDeBarra, botonPrincipal, botonSecundario, entrada, franja } from '@/maqueta/estilos';
import { Escena } from '@/maqueta/escena';
import { DialogoExportar } from '@/maqueta/exportar';
import { buscarFondo, fondoInicial } from '@/maqueta/fondos';
import { Icono, TRAZOS } from '@/maqueta/iconos';
import { ORDEN_DE_VOCES, TonosDeFila, VOCES } from '@/maqueta/tonos';
import { BotonImportar } from '@/maqueta/importar';
import { ListaDelDia } from '@/maqueta/lista-del-dia';
import { simplificar } from '@/maqueta/simplificar';
import { useBiblia } from '@/maqueta/use-biblia';
import { useCanciones } from '@/maqueta/use-canciones';
import { useFondos } from '@/maqueta/use-fondos';
import { useListas } from '@/maqueta/use-listas';
import { PanelDelCapitulo, SelectorDePasaje } from '@/maqueta/vista-biblia';
import { VistaFondos } from '@/maqueta/vista-fondos';
import { useProyector } from '@/maqueta/use-proyector';

interface Posicion {
  /** Id de la canción. */
  cancion: string;
  diapositiva: number;
}

/** Une las diapositivas seguidas de una misma sección. */
function agrupar(diapositivas: Diapositiva[]): { nombre: string; indices: number[] }[] {
  return diapositivas.reduce<{ nombre: string; indices: number[] }[]>((grupos, d, i) => {
    const ultimo = grupos.at(-1);
    if (ultimo?.nombre === d.seccion) ultimo.indices.push(i);
    else grupos.push({ nombre: d.seccion, indices: [i] });
    return grupos;
  }, []);
}

export default function Operador() {
  const guardadas = useCanciones();
  const biblioteca = guardadas.canciones;
  const [vista, setVista] = useState<'cancion' | 'todas' | 'fondos' | 'biblia'>('cancion');
  const [busqueda, setBusqueda] = useState('');
  const [frase, setFrase] = useState('');
  const [candidata, setCandidata] = useState(0);
  // Se fija al abrir: si el evento pasa de medianoche, la lista no cambia sola.
  const [hoy, setHoy] = useState('');
  const [fecha, setFecha] = useState('');
  const planeadas = useListas();
  const { listas } = planeadas;
  const [abierta, setAbierta] = useState<string | null>(null);
  // Lo que ve el público no cambia al abrir otra canción, solo al elegir una diapositiva.
  const [vivo, setVivo] = useState<Posicion | null>(null);
  /** Lo que ya estaba en pantalla al abrir el operador, hasta poder ubicarlo en su canción. */
  const [recuperado, setRecuperado] = useState<Contenido | null>(null);
  const biblia = useBiblia();
  /** Versículo que ve el público. Mientras tanto `vivo` recuerda por dónde iban las canciones. */
  const [versiculo, setVersiculo] = useState<Contenido | null>(null);
  const [corrigiendo, setCorrigiendo] = useState<Posicion | null>(null);
  const guardado = useFondos();
  const { fondos } = guardado;
  const [idDeFondo, setFondo] = useState(fondoInicial.id);
  const [negro, setNegro] = useState(false);
  const [sinLetra, setSinLetra] = useState(false);
  const [logo, setLogo] = useState(false);
  const [tamano, setTamano] = useState(170);
  const buscadorDeFrase = useRef<HTMLInputElement>(null);
  const exportar = useRef<HTMLDialogElement>(null);

  const lista = listas[fecha] ?? [];
  const buscarCancion = (id: string | null | undefined) => biblioteca.find((c) => c.id === id);
  const cancion = buscarCancion(abierta);
  const fondo = buscarFondo(fondos, idDeFondo);
  /** Una canción puede recordar un fondo que ya se eliminó. */
  const fondoPropio = (c: Cancion | undefined) => fondos.find((f) => f.id === c?.fondo)?.id;
  const cancionEnVivo = versiculo ? null : vivo;
  const abiertaEnVivo = cancion !== undefined && abierta === cancionEnVivo?.cancion;
  const fondoDeAbierta = abiertaEnVivo ? fondo : buscarFondo(fondos, fondoPropio(cancion) ?? idDeFondo);
  const secciones = agrupar(cancion?.diapositivas ?? []);
  const buscado = simplificar(frase);
  const coincidencias = (cancion?.diapositivas ?? []).flatMap((d, i) =>
    buscado && simplificar(`${d.seccion} ${d.lineas.join(' ')}`).includes(buscado) ? [i] : [],
  );

  const enVivo = buscarCancion(vivo?.cancion)?.diapositivas ?? [];
  const siguiente = cancionEnVivo ? enVivo[cancionEnVivo.diapositiva + 1] : undefined;
  const enPantalla = vivo ? enVivo[vivo.diapositiva] : undefined;
  const contenido: Contenido | null =
    versiculo ??
    recuperado ??
    (vivo && enPantalla
      ? {
          origen: { tipo: 'cancion', cancionId: vivo.cancion, diapositiva: vivo.diapositiva },
          lineas: enPantalla.lineas,
        }
      : null);
  const lineas = sinLetra ? [] : (contenido?.lineas ?? []);
  const cancionSiguiente = lista[vivo ? lista.indexOf(vivo.cancion) + 1 : 0];
  const siguienteAbierta =
    vista === 'cancion' && cancionSiguiente !== undefined && cancionSiguiente === abierta;

  const { conectado, sinServidor } = useProyector(
    { contenido, fondoId: idDeFondo, negro, sinLetra, logo },
    (guardada) => {
      setFondo(guardada.fondoId);
      setNegro(guardada.negro);
      setSinLetra(guardada.sinLetra);
      setLogo(guardada.logo);
      const origen = guardada.contenido?.origen;
      if (origen?.tipo === 'versiculo') {
        setVersiculo(guardada.contenido);
        biblia.recuperar(origen);
        setVista('biblia');
      } else if (origen) {
        setRecuperado(guardada.contenido);
        setVivo({ cancion: origen.cancionId, diapositiva: origen.diapositiva });
        setAbierta(origen.cancionId);
        setVista('cancion');
      }
    },
  );

  const abrir = (id: string) => {
    setAbierta(id);
    setFrase('');
    setCandidata(0);
    setVista('cancion');
  };
  const proyectar = (posicion: Posicion) => {
    // El fondo de la canción entra al empezarla; después se puede cambiar a mano.
    if (posicion.cancion !== vivo?.cancion) {
      setFondo(fondoPropio(buscarCancion(posicion.cancion)) ?? idDeFondo);
    }
    setRecuperado(null);
    setVersiculo(null);
    biblia.soltar();
    setVivo(posicion);
  };
  /** Vuelve a la canción abierta, o a la vista vacía si no hay ninguna. */
  const cerrarVista = () => {
    setBusqueda('');
    setVista('cancion');
  };
  const pasarASiguiente = () => {
    if (cancionSiguiente === undefined) return;
    if (siguienteAbierta) proyectar({ cancion: cancionSiguiente, diapositiva: 0 });
    else abrir(cancionSiguiente);
  };
  const cambiarLista = (nueva: string[]) => planeadas.guardar(fecha, nueva);
  const alternarEnLista = (id: string) =>
    cambiarLista(lista.includes(id) ? lista.filter((i) => i !== id) : [...lista, id]);
  const cambiarFondoDeCancion = (id: string, nuevo: string | null) => {
    void guardadas.asignarFondo(id, nuevo);
    if (abiertaEnVivo && nuevo !== null) setFondo(nuevo);
  };
  const eliminarFondo = async (id: string) => {
    await guardado.eliminar(id);
    setFondo((actual) => (actual === id ? fondoInicial.id : actual));
  };

  useEffect(() => {
    setHoy(fechaDeHoy());
    setFecha(fechaDeHoy());
  }, []);

  // Elegir un versículo lo proyecta. Al abrir otro capítulo no hay elegido y la pantalla sigue igual.
  useEffect(() => {
    if (biblia.proyectable) setVersiculo(biblia.proyectable);
  }, [biblia.proyectable]);

  // La canción pudo cambiar en el editor: se busca dónde quedó lo que el público está viendo.
  useEffect(() => {
    if (recuperado?.origen.tipo !== 'cancion' || enVivo.length === 0) return;
    const { cancionId, diapositiva } = recuperado.origen;
    const texto = recuperado.lineas.join('\n');
    const iguales = enVivo.flatMap((d, i) => (d.lineas.join('\n') === texto ? [i] : []));
    const cercana = iguales.sort(
      (a, b) => Math.abs(a - diapositiva) - Math.abs(b - diapositiva),
    )[0];
    // Si ya no está, se deja en pantalla lo que había hasta que el operador elija.
    if (cercana === undefined) return;
    setVivo({ cancion: cancionId, diapositiva: cercana });
    setRecuperado(null);
  }, [recuperado, enVivo]);

  // Sin dependencias a propósito: los atajos usan siempre el estado más reciente.
  useEffect(() => {
    const alPulsar = (e: KeyboardEvent) => {
      // Con una ventana abierta, el teclado no debe mover lo que ve el público.
      if (document.querySelector('dialog[open]')) return;
      const tecla = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && tecla === 'f') {
        const buscador =
          buscadorDeFrase.current ?? document.querySelector<HTMLInputElement>('[data-buscar]');
        if (!buscador) return;
        e.preventDefault();
        buscador.select();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey) {
        // Van con Ctrl para que escribir nunca cambie la pantalla. Negro no usa la N:
        // el navegador reserva Ctrl+N y abriría otra ventana.
        const atajo = {
          b: () => setNegro(!negro),
          l: () => setSinLetra(!sinLetra),
          g: () => setLogo(!logo),
          e: () => setCorrigiendo(cancionEnVivo),
          s: pasarASiguiente,
        }[tecla];
        if (!atajo) return;
        e.preventDefault();
        if (!e.repeat) atajo();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      // Antes de mirar los campos: Esc también debe salir desde el buscador.
      if (tecla === 'escape' && (vista === 'todas' || vista === 'biblia')) {
        e.preventDefault();
        if (e.target instanceof HTMLInputElement) e.target.blur();
        cerrarVista();
        return;
      }
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;

      const mover = (paso: number) => {
        if (versiculo) {
          biblia.mover(paso);
          return;
        }
        if (enVivo.length === 0) return;
        setRecuperado(null);
        setVivo(
          (v) =>
            v && {
              ...v,
              diapositiva: Math.min(Math.max(v.diapositiva + paso, 0), enVivo.length - 1),
            },
        );
      };
      if (vista === 'biblia') {
        if (tecla === 'arrowright' || tecla === 'arrowdown') biblia.mover(1);
        else if (tecla === 'arrowleft' || tecla === 'arrowup') biblia.mover(-1);
        else if (/^[\p{L}\d]$/u.test(e.key)) biblia.buscar(e.key.toUpperCase());
        else return;
      } else if (tecla === 'arrowright' || tecla === 'arrowdown') mover(1);
      else if (tecla === 'arrowleft' || tecla === 'arrowup') mover(-1);
      else {
        // Escribir busca en la canción abierta. La tecla cae sola en el campo al enfocarlo,
        // y así también funcionan las tildes, que llegan como "Dead".
        if (vista === 'cancion' && (/^[\p{L}\d¿¡]$/u.test(e.key) || e.key === 'Dead')) {
          buscadorDeFrase.current?.select();
        }
        return;
      }
      e.preventDefault();
    };
    window.addEventListener('keydown', alPulsar);
    return () => window.removeEventListener('keydown', alPulsar);
  });

  const encontradas = biblioteca.filter((c) =>
    simplificar([c.titulo, c.autor, ...c.diapositivas.flatMap((d) => d.lineas)].join(' ')).includes(
      simplificar(busqueda),
    ),
  );
  const errorAlGuardar = guardadas.error ?? planeadas.error;
  const nombreDeLista = fecha === hoy ? 'la lista de hoy' : 'la lista';
  const enCorreccion =
    corrigiendo && buscarCancion(corrigiendo.cancion)?.diapositivas[corrigiendo.diapositiva];

  const botonesDeFondo = fondos.map((f) => (
    <button
      key={f.id}
      title={f.nombre}
      type="button"
      aria-pressed={f === fondo}
      onClick={() => setFondo(f.id)}
      className={`min-w-0 overflow-hidden rounded-sm text-left text-[0.6875rem] font-semibold text-tenue aria-pressed:text-tinta ${
        f === fondo ? 'ring-2 ring-tinta' : 'ring-1 ring-costura hover:ring-tenue'
      }`}
    >
      <Escena lineas={[]} fondo={f} className="aspect-video" />
      <span className="block truncate bg-panel px-1.5 py-0.5">{f.nombre}</span>
    </button>
  ));
  /** Va en el panel derecho, y en la Biblia bajo el capítulo. */
  const enPantallaAhora = (
    <>
      <div className={`${franja} border-t-0`}>
        <h2 className="text-tinta">En pantalla</h2>
        <p
          role="status"
          className={`ml-auto flex items-center gap-1.5 text-xs font-semibold ${
            conectado && !sinServidor ? '' : 'rounded-sm bg-vivo px-2 py-0.5 text-barra'
          }`}
        >
          {conectado && !sinServidor && <span className="size-2 rounded-full bg-emerald-400" />}
          {sinServidor
            ? 'Sin servidor'
            : conectado
              ? 'Proyector conectado'
              : 'Sin proyector'}
        </p>
      </div>
      <Escena
        lineas={lineas}
          pie={contenido?.pie}
        fondo={fondo}
        negro={negro}
        logo={logo}
        animado
        className="aspect-video shrink-0"
      />
      <div className="grid shrink-0 grid-cols-4 gap-px border-y border-costura bg-costura">
        <Control
          icono={TRAZOS.negro}
          nombre="Negro"
          tecla="Ctrl+B"
          activo={negro}
          alPulsar={() => setNegro(!negro)}
        />
        <Control
          icono={TRAZOS.sinLetra}
          nombre="Sin letra"
          tecla="Ctrl+L"
          activo={sinLetra}
          alPulsar={() => setSinLetra(!sinLetra)}
        />
        <Control
          icono={TRAZOS.logo}
          nombre="Logo"
          tecla="Ctrl+G"
          activo={logo}
          alPulsar={() => setLogo(!logo)}
        />
        <Control
          icono={TRAZOS.lapiz}
          nombre="Corregir"
          tecla="Ctrl+E"
          alPulsar={() => setCorrigiendo(cancionEnVivo)}
        />
      </div>
    </>
  );

  return (
    <div
      // Un archivo soltado fuera de Fondos haría que el navegador abandone el operador.
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes('Files')) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'none';
      }}
      onDrop={(e) => e.preventDefault()}
      className={`cabina grid min-h-dvh grid-cols-[minmax(0,1fr)] gap-px bg-costura lg:h-dvh lg:grid-rows-[auto_minmax(0,1fr)] ${
        vista === 'biblia'
          ? 'lg:grid-cols-[clamp(17rem,20vw,24rem)_minmax(0,1fr)]'
          : 'lg:grid-cols-[17rem_minmax(0,1fr)_21rem]'
      }`}
    >
      <header className="flex flex-wrap items-center gap-x-5 gap-y-2 bg-barra px-4 py-2 lg:col-span-full">
        <img src="/logo.png" alt="En Bendición, iglesia cristiana" className="ml-3 h-12" />
        <button
          type="button"
          onClick={() => (vista === 'biblia' ? cerrarVista() : setVista('biblia'))}
          className={botonDeBarra}
        >
          <Icono trazo={vista === 'biblia' ? TRAZOS.canciones : TRAZOS.biblia} />
          {vista === 'biblia' ? 'Ir a canciones' : 'Ir a la Biblia'}
        </button>
        <div className="ml-auto flex gap-1">
          <button
            type="button"
            aria-pressed={vista === 'fondos'}
            onClick={() => setVista(vista === 'fondos' ? 'cancion' : 'fondos')}
            className={botonDeBarra}
          >
            <Icono trazo={TRAZOS.fondos} />
            Fondos
          </button>
          {/* Sin acción todavía: la configuración se construirá más adelante. */}
          <button type="button" title="Próximamente" className={botonDeBarra}>
            <Icono trazo={TRAZOS.configuracion} />
            Configuración
          </button>
        </div>
      </header>

      {vista === 'biblia' ? (
        <PanelDelCapitulo biblia={biblia}>
          {enPantallaAhora}
          <div
            role="group"
            aria-label="Fondo"
            className="grid shrink-0 auto-cols-[4.5rem] grid-flow-col gap-2 overflow-x-auto p-2"
          >
            {botonesDeFondo}
          </div>
        </PanelDelCapitulo>
      ) : (
        <aside className="flex min-h-0 flex-col bg-panel">
          <div className="space-y-2 p-3">
            <button
              type="button"
              aria-pressed={vista === 'todas'}
              onClick={() => {
                setBusqueda('');
                setVista('todas');
              }}
              className="flex h-9 w-full items-center gap-2.5 rounded-md bg-relieve px-3 text-sm font-semibold shadow-filo transition-colors duration-150 hover:bg-zafiro aria-pressed:bg-zafiro"
            >
              <Icono trazo={TRAZOS.canciones} className="size-4" />
              Todas las canciones
              <span className="ml-auto font-medium tabular-nums opacity-75">{biblioteca.length}</span>
            </button>
            <div className="relative">
              <Icono
                trazo={TRAZOS.buscar}
                className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-tenue"
              />
              <input
                type="search"
                aria-label="Buscar canción"
                placeholder="Buscar por título o letra"
                value={busqueda}
                onChange={(e) => {
                  setBusqueda(e.target.value);
                  setVista('todas');
                }}
                className={`${entrada} h-9 w-full pr-2 pl-8 text-sm`}
              />
            </div>
          </div>
          <ListaDelDia
            fecha={fecha}
            hoy={hoy}
            estado={planeadas.estado}
            alReintentar={() => void planeadas.cargar()}
            alCambiarFecha={setFecha}
            listas={listas}
            alCambiarLista={cambiarLista}
            biblioteca={biblioteca}
            abierta={vista === 'cancion' ? abierta : null}
            enVivo={cancionEnVivo?.cancion}
            alAbrir={abrir}
          />
          <Link
            href="/canciones/nueva"
            className="flex h-11 shrink-0 items-center gap-2 border-t border-costura px-3 text-sm font-semibold text-tenue transition-colors duration-150 hover:bg-relieve hover:text-tinta"
          >
            <Icono trazo={TRAZOS.mas} className="size-4" />
            Nueva canción
          </Link>
          <Creditos className="shrink-0 border-t border-costura px-3 py-2" />
        </aside>
      )}

      {vista === 'biblia' ? (
        <SelectorDePasaje biblia={biblia} alCerrar={cerrarVista} />
      ) : vista === 'fondos' ? (
        <VistaFondos
          fondos={fondos}
          enPantalla={fondo.id}
          contarUsos={(id) => biblioteca.filter((c) => c.fondo === id).length}
          alElegir={setFondo}
          alAgregar={guardado.agregar}
          alEliminar={eliminarFondo}
          sinCargar={guardado.sinCargar}
          alReintentar={() => void guardado.cargar()}
        />
      ) : vista === 'todas' ? (
        <main className="flex min-h-0 flex-col bg-cabina">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-costura bg-cabecera px-5 py-3">
            <h2 className="text-xl font-bold">{busqueda ? 'Resultados' : 'Todas las canciones'}</h2>
            <div className="flex flex-wrap gap-2 text-sm font-semibold">
              <BotonImportar alTerminar={() => void guardadas.cargar()} />
              <button
                type="button"
                onClick={() => exportar.current?.showModal()}
                className={`${botonSecundario} flex items-center gap-2`}
              >
                <Icono trazo={TRAZOS.exportar} className="size-4" />
                Exportar canciones
              </button>
              <Link
                href="/canciones/nueva"
                className={`${botonPrincipal} flex items-center gap-2 hover:bg-zafiro-claro`}
              >
                <Icono trazo={TRAZOS.mas} className="size-4" />
                Nueva canción
              </Link>
              <button
                type="button"
                aria-label="Cerrar todas las canciones"
                title="Cerrar (Esc)"
                onClick={cerrarVista}
                className="rounded-md p-2.5 text-tenue transition-colors duration-150 hover:bg-relieve hover:text-tinta"
              >
                <Icono trazo={TRAZOS.cerrar} className="size-4" />
              </button>
            </div>
          </div>
          <ul className="min-h-0 flex-1 overflow-y-auto">
            {encontradas.map((c) => (
              <li
                key={c.id}
                className="flex flex-wrap items-center gap-x-3 border-b border-costura/70 pr-5 hover:bg-panel"
              >
                <button
                  type="button"
                  onClick={() => abrir(c.id)}
                  className="flex min-w-0 flex-1 items-center gap-4 py-2 pl-5 text-left -outline-offset-2"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[0.9375rem] leading-5 font-medium">
                      {c.titulo}
                    </span>
                    <span className="block truncate text-xs text-tenue">{c.autor}</span>
                  </span>
                  <TonosDeFila cancion={c} enColumnas />
                  <span className="w-10 text-right text-sm text-tenue tabular-nums">{c.tempo}</span>
                </button>
                <BotonDeLista
                  nombre={nombreDeLista}
                  bloqueado={planeadas.estado !== 'lista'}
                  enLista={lista.includes(c.id)}
                  alPulsar={() => alternarEnLista(c.id)}
                />
              </li>
            ))}
            {encontradas.length === 0 && (
              <li className="p-5 text-tenue">
                {guardadas.estado === 'cargando' ? (
                  'Cargando canciones…'
                ) : guardadas.estado === 'sin-cargar' ? (
                  <>
                    No se pudieron cargar las canciones.{' '}
                    <button
                      type="button"
                      onClick={() => void guardadas.cargar()}
                      className="font-semibold text-tinta underline"
                    >
                      Reintentar
                    </button>
                  </>
                ) : busqueda ? (
                  `Ninguna canción coincide con “${busqueda}”.`
                ) : (
                  'Todavía no hay canciones guardadas.'
                )}
              </li>
            )}
          </ul>
        </main>
      ) : cancion ? (
        <main className="flex min-h-0 flex-col bg-cabina">
          <div className="border-b border-costura bg-cabecera px-5 pt-3.5 pb-3">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
              <div className="min-w-0">
                <h2 className="truncate text-2xl leading-7 font-bold tracking-tight">
                  {cancion.titulo}
                </h2>
                <p className="truncate text-sm text-tenue">{cancion.autor}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                <dl className="mr-1 flex overflow-hidden rounded-md border border-costura bg-barra/60 shadow-hundido">
                  {(cancion.tonos.length > 0 || (!cancion.tonoMujer && !cancion.tonoHombre)) && (
                    <Dato
                      nombre={cancion.tonos.length > 1 ? 'Tonos' : 'Tono'}
                      valor={textoDeTonos(cancion.tonos) || null}
                    />
                  )}
                  {ORDEN_DE_VOCES.map(
                    (voz) =>
                      cancion[voz] && (
                        <Dato
                          key={voz}
                          nombre={VOCES[voz].nombre}
                          valor={cancion[voz]}
                          color={VOCES[voz].color}
                        />
                      ),
                  )}
                  <Dato nombre="Tempo" valor={cancion.tempo} />
                </dl>
                <Link
                  href={`/canciones/editar?cancion=${cancion.id}`}
                  className={`${botonSecundario} flex items-center gap-2 hover:bg-relieve`}
                >
                  <Icono trazo={TRAZOS.lapiz} className="size-4" />
                  Editar
                </Link>
                <BotonDeLista
                  nombre={nombreDeLista}
                  bloqueado={planeadas.estado !== 'lista'}
                  enLista={lista.includes(cancion.id)}
                  alPulsar={() => alternarEnLista(cancion.id)}
                />
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <nav
                aria-label="Secciones"
                className="flex w-fit max-w-full flex-wrap gap-px overflow-hidden rounded-md border border-costura bg-costura"
              >
                {secciones.map((s, n) => (
                  <button
                    key={n}
                    type="button"
                    aria-current={abiertaEnVivo && s.indices.includes(vivo?.diapositiva ?? -1)}
                    onClick={() => proyectar({ cancion: cancion.id, diapositiva: s.indices[0] ?? 0 })}
                    className="h-[2.125rem] bg-panel px-3.5 text-[0.8125rem] font-semibold text-tenue -outline-offset-2 transition-colors duration-150 hover:bg-relieve hover:text-tinta aria-[current=true]:bg-zafiro aria-[current=true]:text-white"
                  >
                    {s.nombre}
                  </button>
                ))}
              </nav>
              <BuscadorDeFrase
                ref={buscadorDeFrase}
                frase={frase}
                alCambiar={(f) => {
                  setFrase(f);
                  setCandidata(0);
                }}
                candidata={candidata}
                alElegir={setCandidata}
                total={coincidencias.length}
                alProyectar={() => {
                  proyectar({ cancion: cancion.id, diapositiva: coincidencias[candidata] ?? 0 });
                  setFrase('');
                  setCandidata(0);
                }}
              />
            </div>
          </div>

          {/* Cada parte de la canción empieza en su propia fila, con su nombre encima. */}
          <div className="min-h-0 flex-1 space-y-7 overflow-y-auto p-5">
            {secciones.map((s, n) => (
              <section key={n} aria-label={s.nombre}>
                <h3 className="mb-2.5 flex items-center gap-3 text-sm font-bold text-celeste after:h-px after:flex-1 after:bg-relieve">
                  {s.nombre}
                </h3>
                <div
                  className="grid gap-3"
                  style={{
                    gridTemplateColumns: `repeat(auto-fill, minmax(min(${tamano}px, 100%), 1fr))`,
                  }}
                >
                  {s.indices.map((i) => {
                    const d = cancion.diapositivas[i];
                    if (!d) return null;
                    const alAire = abiertaEnVivo && i === vivo?.diapositiva;
                    const esCandidata = coincidencias[candidata] === i;
                    const descartada = buscado !== '' && !coincidencias.includes(i);
                    return (
                      <div key={i} className={`group relative ${descartada ? 'opacity-30' : ''}`}>
                        <button
                          type="button"
                          aria-pressed={alAire}
                          onClick={() => proyectar({ cancion: cancion.id, diapositiva: i })}
                          className={`block w-full overflow-hidden rounded-sm text-left shadow-md shadow-black/40 ring-costura ${
                            esCandidata
                              ? 'ring-3 ring-white'
                              : alAire
                                ? 'ring-3 ring-vivo'
                                : 'ring-1 hover:ring-2 hover:ring-tenue'
                          }`}
                        >
                          <Escena
                            lineas={d.lineas}
                            fondo={fondoDeAbierta}
                            miniatura
                            className="aspect-video"
                          />
                          <span
                            className={`flex h-6 items-center gap-2 px-2 text-xs font-bold ${
                              alAire ? 'bg-vivo text-barra' : 'bg-panel'
                            }`}
                          >
                            <span className={`tabular-nums ${alAire ? '' : 'text-tenue'}`}>{i + 1}</span>
                            <span className="sr-only">{d.seccion}</span>
                          </span>
                        </button>
                        <button
                          type="button"
                          aria-label={`Corregir ${d.seccion}, diapositiva ${i + 1}`}
                          title="Corregir"
                          onClick={() => setCorrigiendo({ cancion: cancion.id, diapositiva: i })}
                          className="absolute top-1.5 right-1.5 rounded-sm bg-barra/85 p-1.5 opacity-0 group-hover:opacity-100 hover:bg-zafiro focus-visible:opacity-100 pointer-coarse:opacity-100"
                        >
                          <Icono trazo={TRAZOS.lapiz} className="size-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>

          <div className="flex min-h-11 shrink-0 flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-costura bg-panel px-5 py-1.5 text-[0.8125rem] font-medium text-tenue">
            <label className="flex items-center gap-2.5">
              Fondo de esta canción
              <select
                value={fondoPropio(cancion) ?? ''}
                onChange={(e) => {
                  cambiarFondoDeCancion(cancion.id, e.target.value || null);
                  // Al soltarlo, las flechas vuelven a mover las diapositivas.
                  e.currentTarget.blur();
                }}
                className={`${entrada} h-8 px-2`}
              >
                <option value="">El que esté en pantalla</option>
                {fondos.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.nombre}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-2.5">
              Tamaño
              <input
                type="range"
                min={130}
                max={360}
                value={tamano}
                onChange={(e) => setTamano(Number(e.target.value))}
                onPointerUp={(e) => e.currentTarget.blur()}
                className="w-28 accent-zafiro"
              />
            </label>
          </div>
        </main>
      ) : (
        <main className="flex min-h-80 flex-col items-center justify-center gap-3 bg-cabina p-8 text-center">
          {guardadas.estado === 'cargando' || planeadas.estado === 'cargando' ? (
            <p className="text-tenue">Cargando…</p>
          ) : (
            <>
              <Icono trazo={TRAZOS.canciones} className="size-12 text-tenue/50" />
              <h2 className="text-xl font-bold">
                {planeadas.estado === 'lista' && lista.length === 0
                  ? `No hay canciones en ${nombreDeLista}`
                  : 'Ninguna canción abierta'}
              </h2>
              <p className="max-w-sm text-tenue">
                {planeadas.estado === 'lista' && lista.length === 0
                  ? 'Busca las que se van a cantar y agrégalas a la lista.'
                  : 'Elige una de la lista o búscala entre todas.'}
              </p>
              <button
                type="button"
                onClick={() => setVista('todas')}
                className={`${botonPrincipal} mt-2 font-semibold`}
              >
                Ver todas las canciones
              </button>
            </>
          )}
        </main>
      )}

      {/* La Biblia usa todo el ancho: aquí solo hay controles de lo que está en pantalla. */}
      <aside
        className={`min-h-0 flex-col bg-lateral lg:overflow-y-auto ${vista === 'biblia' ? 'hidden' : 'flex'}`}
      >
        {vista !== 'biblia' && enPantallaAhora}

        <section className="px-4 py-3">
          <h2 className="mb-1 text-xs font-semibold text-tenue">
            {siguiente
              ? `Sigue ${siguiente.seccion}`
              : versiculo
                ? biblia.siguiente
                  ? `Sigue el versículo ${biblia.siguiente.versiculo}`
                  : 'Versículo de la Biblia'
                : vivo
                  ? 'Fin de la canción'
                  : 'Elige una diapositiva para empezar'}
          </h2>
          <p className="min-h-11 leading-snug font-medium">
            {(siguiente ?? (versiculo ? biblia.siguiente : undefined))?.lineas.map((l, i) => (
              <span key={i} className="block">
                {l}
              </span>
            ))}
          </p>
        </section>

        <section>
          <h2 className={`${franja} text-tinta`}>Fondo</h2>
          <div className="grid max-h-52 grid-cols-4 gap-2 overflow-y-auto p-3">
            {botonesDeFondo}
          </div>
        </section>

        <div className="mt-auto space-y-2 border-t border-costura bg-barra/30 p-3">
          {cancionSiguiente === undefined ? (
            <p className="py-1 text-center text-sm text-tenue">No hay más canciones en la lista.</p>
          ) : (
            <button
              type="button"
              onClick={pasarASiguiente}
              className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-left shadow-filo transition-colors duration-150 hover:bg-zafiro-claro ${
                siguiente ? 'bg-relieve' : 'bg-zafiro'
              }`}
            >
              <Icono trazo={TRAZOS.siguiente} className="size-4" />
              <span className="min-w-0 flex-1">
                <span className="block text-xs opacity-80">
                  {siguienteAbierta ? 'Proyectar canción' : 'Siguiente canción'}
                </span>
                <span className="block truncate text-[0.9375rem] leading-5 font-semibold">
                  {buscarCancion(cancionSiguiente)?.titulo}
                </span>
              </span>
              <kbd>Ctrl+S</kbd>
            </button>
          )}
          <button
            type="button"
            onClick={() => window.open('/proyector', 'proyector', 'popup,width=1280,height=720')}
            className={`${botonPrincipal} flex h-11 w-full items-center justify-center gap-2.5 font-bold`}
          >
            <Icono trazo={TRAZOS.proyectar} />
            Proyectar
          </button>
        </div>
      </aside>

      {errorAlGuardar && (
        <div
          role="alert"
          className="fixed bottom-4 left-1/2 z-10 flex max-w-xl -translate-x-1/2 items-center gap-4 rounded-md border border-aviso bg-barra px-4 py-3 text-sm font-medium shadow-2xl shadow-black/60"
        >
          {errorAlGuardar}
          <button
            type="button"
            onClick={() => {
              guardadas.descartarError();
              planeadas.descartarError();
            }}
            className="font-bold underline"
          >
            Cerrar
          </button>
        </div>
      )}
      <DialogoExportar ref={exportar} canciones={biblioteca} />
      {corrigiendo && enCorreccion && (
        <DialogoCorregir
          seccion={enCorreccion.seccion}
          lineas={enCorreccion.lineas}
          fondo={corrigiendo.cancion === abierta ? fondoDeAbierta : fondo}
          enVivo={
            corrigiendo.cancion === vivo?.cancion &&
            enVivo[vivo.diapositiva]?.seccion === enCorreccion.seccion &&
            enVivo[vivo.diapositiva]?.indice === enCorreccion.indice
          }
          alGuardar={(nuevas) => {
            if (
              corrigiendo.cancion === vivo?.cancion &&
              corrigiendo.diapositiva === vivo.diapositiva
            ) {
              setRecuperado(null);
            }
            void guardadas.corregir(corrigiendo.cancion, enCorreccion, nuevas);
          }}
          alCerrar={() => setCorrigiendo(null)}
        />
      )}
    </div>
  );
}

function Dato({
  nombre,
  valor,
  color = 'text-tenue',
}: {
  nombre: string;
  valor: string | number | null;
  color?: string;
}) {
  return (
    <div className="flex items-center gap-1.5 border-costura px-3 py-1.5 not-first:border-l">
      <dt className={`text-xs font-medium ${color}`}>{nombre}</dt>
      <dd className="font-bold tabular-nums">{valor ?? '–'}</dd>
    </div>
  );
}

function BotonDeLista(props: {
  nombre: string;
  bloqueado: boolean;
  enLista: boolean;
  alPulsar: () => void;
}) {
  return (
    <button
      type="button"
      disabled={props.bloqueado}
      onClick={props.alPulsar}
      className={`flex items-center gap-2 rounded-md px-3 py-1.5 disabled:opacity-50 text-[0.8125rem] font-semibold transition-colors duration-150 ${
        props.enLista
          ? 'text-tenue hover:bg-relieve hover:text-tinta'
          : 'bg-relieve shadow-filo hover:bg-zafiro'
      }`}
    >
      <Icono trazo={props.enLista ? TRAZOS.quitar : TRAZOS.mas} className="size-3.5" />
      {props.enLista ? `Quitar de ${props.nombre}` : `Agregar a ${props.nombre}`}
    </button>
  );
}

function Control(props: {
  icono: string;
  nombre: string;
  tecla: string;
  activo?: boolean;
  alPulsar: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={props.activo}
      onClick={props.alPulsar}
      className="flex flex-col items-center gap-1 bg-lateral py-2 text-xs font-semibold -outline-offset-2 transition-colors duration-150 hover:bg-relieve aria-pressed:bg-vivo aria-pressed:text-barra"
    >
      <Icono trazo={props.icono} />
      {props.nombre}
      <kbd>{props.tecla}</kbd>
    </button>
  );
}
