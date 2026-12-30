import { expect, it } from 'vitest';
import { leerCsv } from './leer-csv';

it('lee celdas vacías, comas, comillas y saltos de línea', () => {
  expect(leerCsv(',a,\r\n"x, ""y""\nz",,b')).toEqual([
    ['', 'a', ''],
    ['x, "y"\nz', '', 'b'],
  ]);
});
