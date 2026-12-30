import type { CasoDeUso } from '../../../../compartido/aplicacion/caso-de-uso';
import { Fecha } from '../../dominio/modelo/fecha';
import {
  buscarCancion,
  type CancionConocida,
  leerPlan,
  simplificarNombre,
} from '../../dominio/modelo/plan-de-hoja';
import type { HojaDeListas } from '../../dominio/puertos/hoja-de-listas';
import type { RegistroDeHoja } from '../../dominio/puertos/registro-de-hoja';
import type { RepositorioDeListas } from '../../dominio/puertos/repositorio-de-listas';
import type { GuardarLista } from './guardar-lista';

export interface FechaDeHoja {
  fecha: string;
  /** Alguien cambió la lista en el operador: la hoja ya no la toca. */
  manual: boolean;
  /** Canciones de la hoja que no se pudieron poner, con las parecidas para elegir. */
  pendientes: { nombre: string; opciones: CancionConocida[] }[];
}

export interface ResultadoDeHoja {
  configurada: boolean;
  /** Si cambió alguna lista guardada. */
  actualizada: boolean;
  fechas: FechaDeHoja[];
  ilegibles: string[];
}

const iguales = (a: string[], b: string[]) => a.join() === b.join();

/** Arma las listas de hoy en adelante según la hoja, sin pisar lo que se cambió a mano. */
export class SincronizarConHoja implements CasoDeUso<string, ResultadoDeHoja> {
  private enCurso: Promise<unknown> = Promise.resolve();

  constructor(
    private readonly hoja: HojaDeListas,
    private readonly registro: RegistroDeHoja,
    private readonly listas: RepositorioDeListas,
    private readonly guardarLista: GuardarLista,
  ) {}

  /** De una en una: dos operadores a la vez crearían dos veces la misma lista. */
  ejecutar(hoy: string): Promise<ResultadoDeHoja> {
    const turno = this.enCurso.then(() => this.sincronizar(Fecha.crear(hoy)));
    this.enCurso = turno.catch(() => undefined);
    return turno;
  }

  private async sincronizar(hoy: Fecha): Promise<ResultadoDeHoja> {
    const resultado: ResultadoDeHoja = {
      configurada: this.hoja.configurada,
      actualizada: false,
      fechas: [],
      ilegibles: [],
    };
    if (!this.hoja.configurada) return resultado;

    // Primero lo lento: lo que se cambie a mano mientras tanto debe contar.
    const plan = leerPlan(await this.hoja.leer(), hoy);
    resultado.ilegibles = plan.ilegibles;
    const canciones = await this.registro.canciones();
    const nombres = await this.registro.nombres();
    const aplicadas = await this.registro.aplicadas();
    const guardadas = new Map(
      (await this.listas.listar()).map((l) => [
        l.fecha.valor,
        l.elementos.map((e) => e.cancionId),
      ]),
    );

    for (const [fecha, anotadas] of plan.fechas) {
      // Una fecha sin cantos todavía no se planea: no hay nada que poner.
      if (fecha < hoy.valor || anotadas.length === 0) continue;
      const pendientes: FechaDeHoja['pendientes'] = [];
      const halladas = new Set<string>();
      for (const anotada of anotadas) {
        const elegida = nombres.get(simplificarNombre(anotada.nombre));
        const { segura, opciones } = buscarCancion(anotada, canciones);
        const id = elegida ?? segura?.id;
        if (id) halladas.add(id);
        else pendientes.push({ nombre: anotada.nombre, opciones });
      }

      const nueva = [...halladas];
      const actual = guardadas.get(fecha) ?? [];
      // Eliminar una canción del sistema la saca de la lista, y eso no es un cambio a mano.
      const previa = (aplicadas.get(fecha) ?? []).filter((id) => canciones.some((c) => c.id === id));
      const manual = actual.length > 0 && !iguales(actual, previa) && !iguales(actual, nueva);
      // Si se cambió a mano, lo que faltaba ya lo resolvió quien la cambió.
      resultado.fechas.push({ fecha, manual, pendientes: manual ? [] : pendientes });
      if (manual) continue;
      if (!iguales(actual, nueva)) {
        const elementos = nueva.map((cancionId) => ({ tipo: 'cancion' as const, cancionId }));
        await this.guardarLista.ejecutar({ fecha, elementos });
        resultado.actualizada = true;
      }
      if (!iguales(aplicadas.get(fecha) ?? [], nueva)) {
        await this.registro.marcarAplicada(fecha, nueva);
      }
    }
    return resultado;
  }
}
