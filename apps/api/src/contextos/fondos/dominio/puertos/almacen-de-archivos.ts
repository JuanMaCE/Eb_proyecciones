export const ALMACEN_DE_ARCHIVOS = Symbol('ALMACEN_DE_ARCHIVOS');

export interface AlmacenDeArchivos {
  /** Lleva un archivo recién recibido a su lugar definitivo. */
  guardar(recibido: string, ubicacion: string): Promise<void>;
  /** No falla si el archivo ya no existe. */
  eliminar(ubicacion: string): Promise<void>;
}
