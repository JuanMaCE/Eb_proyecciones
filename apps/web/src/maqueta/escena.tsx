import type { Pie } from './canal';
import type { Fondo } from './fondos';

interface Props {
  lineas: string[];
  /** Cita y derechos de un versículo. Solo se ve junto a su texto. */
  pie?: Pie;
  fondo: Fondo;
  negro?: boolean;
  /** Muestra el logo en lugar de la letra. */
  logo?: boolean;
  animado?: boolean;
  /** Letra ampliada para la cuadrícula del operador. */
  miniatura?: boolean;
  className?: string;
}

/** Reduce el tamaño si hace falta para que ninguna línea se parta en dos. */
function tamanoDeLetra(lineas: string[]): string {
  const masLarga = Math.max(1, ...lineas.map((l) => l.length));
  return `${Math.min(5.6, 146 / masLarga)}cqw`;
}

/** Lo que ve el público. Se usa igual en el proyector, la vista en vivo y las miniaturas. */
export function Escena({
  lineas,
  pie,
  fondo,
  negro = false,
  logo = false,
  animado = false,
  miniatura = false,
  className = '',
}: Props) {
  const conPie = !logo && lineas.length > 0 ? pie : undefined;

  return (
    <div className={`escena ${className}`}>
      {!negro && (
        <>
          <CapaDeFondo fondo={fondo} animado={animado} />
          {logo && (
            <img src="/logo.png" alt="En Bendición, iglesia cristiana" className="logo-en-escena" />
          )}
          {/* La clave reinicia solo la letra; el fondo sigue sin cortes. */}
          <div
            key={[conPie?.cita, ...lineas].join('|')}
            className={`letra ${animado ? 'letra-entra' : ''} ${miniatura ? 'letra-miniatura' : ''}`}
            style={miniatura ? undefined : { fontSize: tamanoDeLetra(lineas) }}
          >
            {conPie && <strong className="cita">{conPie.cita}</strong>}
            {(logo ? [] : lineas).map((linea, i) => (
              <span key={i}>{linea}</span>
            ))}
          </div>
          {conPie && <p className="pie">{conPie.aviso}</p>}
        </>
      )}
    </div>
  );
}

function CapaDeFondo({ fondo, animado }: { fondo: Fondo; animado: boolean }) {
  const { archivo } = fondo;
  if (!archivo) {
    return (
      <div
        className={`fondo fondo-${fondo.id} ${animado ? 'fondo-animado' : ''}`}
        style={fondo.estilo}
      >
        <i />
        <i />
        <i />
      </div>
    );
  }
  if (animado && archivo.tipo === 'video') {
    return (
      <video
        key={archivo.url}
        src={archivo.url}
        poster={archivo.miniatura}
        className="fondo-de-archivo"
        autoPlay
        loop
        muted
        playsInline
      />
    );
  }
  return (
    <img src={animado ? archivo.url : archivo.miniatura} alt="" className="fondo-de-archivo" />
  );
}
