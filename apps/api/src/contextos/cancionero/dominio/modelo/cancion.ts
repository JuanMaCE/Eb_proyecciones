import { RaizDeAgregado } from '../../../../compartido/dominio/raiz-de-agregado';
import { DatoInvalido } from '../errores';
import type { EnlaceYoutube } from './enlace-youtube';
import type { Letra, UbicacionDeDiapositiva } from './letra';
import type { Tempo } from './tempo';
import type { Tonalidades } from './tonalidades';
import type { Tono } from './tono';

export interface DatosDeCancion {
  titulo: string;
  autorPrincipalId: string;
  coautorIds: string[];
  letra: Letra;
  tonos: Tonalidades;
  /** Tono cuando dirige una mujer. */
  tonoMujer?: Tono;
  /** Tono cuando dirige un hombre. */
  tonoHombre?: Tono;
  tempo?: Tempo;
  youtube?: EnlaceYoutube;
  /** Fondo que entra al proyectarla. Pertenece a otro contexto: aquí solo se conoce su id. */
  fondoId?: string;
}

export class Cancion extends RaizDeAgregado {
  private constructor(
    id: string,
    private actuales: Readonly<DatosDeCancion>,
  ) {
    super(id);
  }

  static crear(id: string, datos: DatosDeCancion): Cancion {
    return new Cancion(id, validar(datos));
  }

  get datos(): Readonly<DatosDeCancion> {
    return this.actuales;
  }

  /** Reemplaza todos los datos: lo que no venga queda vacío. */
  editar(datos: DatosDeCancion): void {
    this.actuales = validar(datos);
  }

  corregirDiapositiva(ubicacion: UbicacionDeDiapositiva, lineas: string[]): void {
    this.editar({
      ...this.actuales,
      letra: this.actuales.letra.corregirDiapositiva(ubicacion, lineas),
    });
  }

  asignarFondo(fondoId: string | undefined): void {
    this.editar({ ...this.actuales, fondoId });
  }
}

function validar(datos: DatosDeCancion): DatosDeCancion {
  const titulo = datos.titulo.trim().replace(/\s+/g, ' ');
  if (!titulo) throw new DatoInvalido('La canción necesita un título');

  const autores = [datos.autorPrincipalId, ...datos.coautorIds];
  if (new Set(autores).size !== autores.length) {
    throw new DatoInvalido('Un autor no puede aparecer dos veces en la misma canción');
  }
  if (datos.fondoId !== undefined && !/^[a-z0-9-]+$/.test(datos.fondoId)) {
    throw new DatoInvalido('El fondo elegido no es válido');
  }
  return { ...datos, titulo };
}
