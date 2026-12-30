'use client';

import { Icono, TRAZOS } from './iconos';
import type { EstadoDeHoja } from './use-listas';

const fechaBreve = (iso: string): string =>
  new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(
    new Date(iso),
  );

/** Lo que la hoja de cálculo no pudo poner solo en la lista. */
export function AvisoDeHoja(props: {
  fecha: string;
  hoja: EstadoDeHoja;
  alCambiarFecha: (fecha: string) => void;
  alElegir: (nombre: string, cancionId: string) => void;
  /** Descarta los cambios hechos a mano. */
  alVolverALaHoja: () => void;
}) {
  const { hoja, fecha } = props;
  const actual = hoja.fechas.find((f) => f.fecha === fecha);
  const otras = hoja.fechas.filter((f) => f.fecha !== fecha && f.pendientes.length > 0);

  return (
    <>
      {actual && actual.pendientes.length > 0 && (
        <div role="alert" className="m-2 rounded-md border border-aviso/60 bg-barra/70 p-3 text-sm">
          <p className="flex items-center gap-2 font-semibold text-aviso">
            <Icono trazo={TRAZOS.alerta} className="size-4" />
            {actual.pendientes.length === 1
              ? 'Falta 1 canción de la hoja'
              : `Faltan ${actual.pendientes.length} canciones de la hoja`}
          </p>
          <ul className="mt-2 space-y-2.5">
            {actual.pendientes.map(({ nombre, opciones }) => (
              <li key={nombre}>
                <p className="font-medium">{nombre}</p>
                <p className="text-xs text-tenue">
                  {opciones.length > 0 ? '¿Cuál es?' : 'No está guardada en el sistema'}
                </p>
                {opciones.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => props.alElegir(nombre, o.id)}
                    className="mt-1 block w-full rounded-md bg-relieve px-2.5 py-1.5 text-left shadow-filo transition-colors duration-150 hover:bg-zafiro"
                  >
                    <span className="block truncate leading-5 font-medium">{o.titulo}</span>
                    <span className="block truncate text-xs text-tenue">
                      {o.autores.join(' con ')}
                    </span>
                  </button>
                ))}
              </li>
            ))}
          </ul>
        </div>
      )}
      {actual?.manual && (
        <p className="border-b border-costura/60 px-3 py-2 text-xs text-tenue">
          Cambiaste esta lista a mano y ya no sigue la hoja.{' '}
          <button
            type="button"
            onClick={props.alVolverALaHoja}
            className="font-semibold text-tinta underline"
          >
            Volver a la hoja
          </button>
        </p>
      )}
      {otras.map((f) => (
        <button
          key={f.fecha}
          type="button"
          onClick={() => props.alCambiarFecha(f.fecha)}
          className="flex w-full items-center gap-2 border-b border-costura/60 px-3 py-2 text-left text-xs font-medium text-aviso hover:bg-relieve/50"
        >
          <Icono trazo={TRAZOS.alerta} className="size-3.5" />
          {fechaBreve(f.fecha)}: {f.pendientes.length === 1 ? 'falta' : 'faltan'}{' '}
          {f.pendientes.length} {f.pendientes.length === 1 ? 'canción' : 'canciones'}
        </button>
      ))}
      {hoja.ilegibles.length > 0 && (
        <p role="alert" className="border-b border-costura/60 px-3 py-2 text-xs text-aviso">
          La hoja tiene una fecha que no se entiende: “{hoja.ilegibles.join('”, “')}”
        </p>
      )}
      {hoja.error && (
        <p role="status" className="border-b border-costura/60 px-3 py-2 text-xs text-tenue">
          {hoja.error}. Se usa la última lista guardada.
        </p>
      )}
    </>
  );
}
