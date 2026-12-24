import { randomUUID } from 'node:crypto';
import type { CasoDeUso } from '../../../../compartido/aplicacion/caso-de-uso';
import { Fecha } from '../../dominio/modelo/fecha';
import { type Elemento, Lista } from '../../dominio/modelo/lista';
import type { RepositorioDeListas } from '../../dominio/puertos/repositorio-de-listas';

export interface GuardarListaEntrada {
  fecha: string;
  elementos: Elemento[];
}

/** Deja la lista de esa fecha exactamente como se recibe; la crea si no existía. */
export class GuardarLista implements CasoDeUso<GuardarListaEntrada> {
  constructor(private readonly listas: RepositorioDeListas) {}

  async ejecutar(entrada: GuardarListaEntrada): Promise<void> {
    const fecha = Fecha.crear(entrada.fecha);
    const lista = (await this.listas.buscarPorFecha(fecha)) ?? Lista.crear(randomUUID(), fecha);
    lista.reemplazarElementos(entrada.elementos);
    await this.listas.guardar(lista);
  }
}
