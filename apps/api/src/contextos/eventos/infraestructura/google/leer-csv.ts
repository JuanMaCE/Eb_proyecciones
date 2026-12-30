/** Una celda puede traer comas, comillas dobles repetidas y saltos de línea si va entre comillas. */
export function leerCsv(texto: string): string[][] {
  const filas: string[][] = [];
  // El salto inicial hace que la primera fila se lea como las demás.
  for (const [, separador, entreComillas, simple] of `\n${texto}`.matchAll(
    /(,|\r?\n)(?:"((?:[^"]|"")*)"|([^",\r\n]*))/g,
  )) {
    if (separador !== ',') filas.push([]);
    filas.at(-1)?.push(entreComillas?.replaceAll('""', '"') ?? simple ?? '');
  }
  return filas;
}
