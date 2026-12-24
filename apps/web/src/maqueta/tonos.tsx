import { type Cancion, textoDeTonos } from './datos';

/** Cada voz tiene su color; el nombre aparece al pasar el cursor y para lectores de pantalla. */
export const VOCES = {
  tonoMujer: { nombre: 'Mujer', color: 'text-mujer', fondo: 'bg-mujer/12' },
  tonoHombre: { nombre: 'Hombre', color: 'text-hombre', fondo: 'bg-hombre/12' },
} as const;

export type Voz = keyof typeof VOCES;
export const ORDEN_DE_VOCES: Voz[] = ['tonoMujer', 'tonoHombre'];

/** Con `enColumnas` reserva el lugar del tono que falta, para que las filas queden alineadas. */
export function TonosDeFila({
  cancion,
  enColumnas = false,
}: {
  cancion: Pick<Cancion, 'tonos' | Voz>;
  enColumnas?: boolean;
}) {
  return (
    <span className="flex shrink-0 items-center gap-1.5 text-sm font-semibold whitespace-nowrap">
      {cancion.tonos.length > 0 && <span>{textoDeTonos(cancion.tonos)}</span>}
      {ORDEN_DE_VOCES.map((voz) => {
        const { nombre, color, fondo } = VOCES[voz];
        const tono = cancion[voz];
        if (!tono) return enColumnas && <span key={voz} aria-hidden="true" className="w-12" />;
        return (
          <span
            key={voz}
            title={`Tono de ${nombre.toLowerCase()}: ${tono}`}
            className={`rounded-md px-2 py-0.5 text-center ${color} ${fondo} ${
              enColumnas ? 'w-12' : ''
            }`}
          >
            <span className="sr-only">{nombre}</span>
            {tono}
          </span>
        );
      })}
    </span>
  );
}
