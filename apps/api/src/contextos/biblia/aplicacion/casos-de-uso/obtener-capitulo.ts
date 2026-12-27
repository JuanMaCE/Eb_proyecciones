import type { CasoDeUso } from '../../../../compartido/aplicacion/caso-de-uso';
import { CapituloNoDisponible, FuenteInaccesible, ReferenciaInvalida } from '../../dominio/errores';
import type { Capitulo } from '../../dominio/modelo/capitulo';
import { crearReferencia, type Referencia } from '../../dominio/modelo/referencia';
import { VERSIONES } from '../../dominio/modelo/version';
import type { BibliasLocales } from '../../dominio/puertos/biblias-locales';
import type { RepositorioDeCapitulos } from '../../dominio/puertos/repositorio-de-capitulos';
import type {
  CapituloDelServicio,
  ServicioDeBiblias,
} from '../../dominio/puertos/servicio-de-biblias';

const DIA_MS = 24 * 60 * 60 * 1000;
/** Desde aquí se intenta renovar la copia, con margen por si ese día no hay internet. */
const RENOVAR_DESPUES_DE_MS = 15 * DIA_MS;
/** API.Bible exige actualizar lo guardado al menos cada 30 días. */
const VENCE_DESPUES_DE_MS = 30 * DIA_MS;

export interface ObtenerCapituloEntrada {
  version: string;
  libro: string;
  capitulo: number;
}

export class ObtenerCapitulo implements CasoDeUso<ObtenerCapituloEntrada, Capitulo> {
  constructor(
    private readonly locales: BibliasLocales,
    private readonly servicio: ServicioDeBiblias,
    private readonly copias: RepositorioDeCapitulos,
    private readonly ahora: () => Date = () => new Date(),
  ) {}

  async ejecutar({ version, libro, capitulo }: ObtenerCapituloEntrada): Promise<Capitulo> {
    const elegida = VERSIONES.find((v) => v.id === version);
    if (!elegida) throw new ReferenciaInvalida('Esa versión no existe');
    const referencia = crearReferencia(libro, capitulo);
    if (elegida.origen === 'local') return this.locales.leer(version, referencia);

    const { versiculos, aviso, comprobante } = await this.delServicio(version, referencia);
    if (comprobante) this.servicio.avisarUso(comprobante);
    return { versiculos, aviso };
  }

  private async delServicio(version: string, referencia: Referencia): Promise<CapituloDelServicio> {
    const ahora = this.ahora();
    await this.copias.eliminarAnterioresA(new Date(ahora.getTime() - VENCE_DESPUES_DE_MS));
    const copia = await this.copias.buscar(version, referencia);
    if (copia && ahora.getTime() - copia.obtenidoEn.getTime() < RENOVAR_DESPUES_DE_MS) return copia;

    try {
      const nuevo = await this.servicio.pedir(version, referencia);
      await this.copias.guardar(version, referencia, { ...nuevo, obtenidoEn: ahora });
      return nuevo;
    } catch (error) {
      if (error instanceof FuenteInaccesible && copia) return copia;
      // Si el servicio lo retiró, tampoco se puede conservar la copia.
      if (error instanceof CapituloNoDisponible) await this.copias.eliminar(version, referencia);
      throw error;
    }
  }
}
