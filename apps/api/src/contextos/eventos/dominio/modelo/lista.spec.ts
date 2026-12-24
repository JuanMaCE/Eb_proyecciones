import { describe, expect, it } from 'vitest';
import { ListaInvalida } from '../errores';
import { Fecha } from './fecha';
import { type Elemento, Lista } from './lista';

const cancion = (cancionId: string): Elemento => ({ tipo: 'cancion', cancionId });

describe('Lista', () => {
  it('conserva el orden y rechaza repetidas sin perder lo que tenía', () => {
    const lista = Lista.crear('1', Fecha.crear('2026-12-24'));
    lista.reemplazarElementos([cancion('b'), cancion('a')]);
    expect(() => lista.reemplazarElementos([cancion('a'), cancion('a')])).toThrow(ListaInvalida);
    expect(lista.elementos).toEqual([cancion('b'), cancion('a')]);
  });
});

describe('Fecha', () => {
  it('acepta un año bisiesto', () => expect(Fecha.crear('2028-02-29').valor).toBe('2028-02-29'));
  it.each(['2026-02-30', '2026-13-01', '0000-01-01', '24-12-2026', '2026-12-24T10:00', ''])(
    'rechaza "%s"',
    (valor) => expect(() => Fecha.crear(valor)).toThrow(ListaInvalida),
  );
});
