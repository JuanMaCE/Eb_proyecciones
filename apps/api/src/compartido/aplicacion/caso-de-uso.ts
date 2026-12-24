/** Puerto de entrada: lo que el exterior puede pedirle a la aplicación. */
export interface CasoDeUso<Entrada, Salida = void> {
  ejecutar(entrada: Entrada): Promise<Salida>;
}
