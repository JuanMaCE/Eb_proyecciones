import type { CasoDeUso } from '../../../../compartido/aplicacion/caso-de-uso';
import type { Elemento } from '../../dominio/modelo/lista';
import type { RepositorioDeListas } from '../../dominio/puertos/repositorio-de-listas';

export interface ListaDetalle {
  id: string;
  fecha: string;
  elementos: readonly Elemento[];
}

export class ObtenerListas implements CasoDeUso<void, ListaDetalle[]> {
  constructor(private readonly listas: RepositorioDeListas) {}

  async ejecutar(): Promise<ListaDetalle[]> {
    const listas = await this.listas.listar();
    return listas.map(({ id, fecha, elementos }) => ({ id, fecha: fecha.valor, elementos }));
  }
}
