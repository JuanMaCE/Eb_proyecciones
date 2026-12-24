import { describe, expect, it } from 'vitest';
import { DatoInvalido } from '../errores';
import { Cancion } from './cancion';
import { EnlaceYoutube } from './enlace-youtube';
import { Letra } from './letra';
import { Tempo } from './tempo';
import { Tonalidades } from './tonalidades';
import { Tono } from './tono';

const base = {
  titulo: ' Mi   canción ',
  autorPrincipalId: 'a',
  coautorIds: ['b'],
  letra: Letra.desdeTexto('[Coro]\nuno'),
  tonos: Tonalidades.crear([]),
};

describe('Cancion', () => {
  it('limpia el título', () => {
    expect(Cancion.crear('1', base).datos.titulo).toBe('Mi canción');
  });

  it('rechaza título vacío y autores repetidos', () => {
    expect(() => Cancion.crear('1', { ...base, titulo: ' ' })).toThrow(DatoInvalido);
    expect(() => Cancion.crear('1', { ...base, coautorIds: ['a'] })).toThrow(DatoInvalido);
  });

  it('al editar exige lo mismo que al crear, y si falla no cambia nada', () => {
    const cancion = Cancion.crear('1', base);
    expect(() => cancion.editar({ ...base, titulo: ' ' })).toThrow(DatoInvalido);
    expect(cancion.datos.titulo).toBe('Mi canción');
    cancion.editar({ ...base, titulo: 'Otra' });
    expect(cancion.datos.titulo).toBe('Otra');
  });

  it('asigna y quita el fondo', () => {
    const cancion = Cancion.crear('1', base);
    cancion.asignarFondo('aurora');
    expect(cancion.datos.fondoId).toBe('aurora');
    expect(() => cancion.asignarFondo('')).toThrow(DatoInvalido);
    cancion.asignarFondo(undefined);
    expect(cancion.datos.fondoId).toBeUndefined();
  });
});

describe('Datos musicales', () => {
  it.each(['F', 'Bb', 'C#m'])('acepta el tono %s', (t) => expect(Tono.crear(t).valor).toBe(t));
  it.each(['H', 'Fa', 'f', ''])('rechaza el tono "%s"', (t) => {
    expect(() => Tono.crear(t)).toThrow(DatoInvalido);
  });
  it('admite hasta tres tonos distintos y conserva su orden', () => {
    expect(Tonalidades.crear([' G ', 'F', 'C#m']).valores).toEqual(['G', 'F', 'C#m']);
    expect(Tonalidades.crear([]).valores).toEqual([]);
    expect(() => Tonalidades.crear(['A', 'B', 'C', 'D'])).toThrow(DatoInvalido);
    expect(() => Tonalidades.crear(['F', 'F'])).toThrow(DatoInvalido);
    expect(() => Tonalidades.crear(['F', 'H'])).toThrow(DatoInvalido);
  });
  it.each([19, 301, 97.5, Number.NaN])('rechaza el tempo %s', (t) => {
    expect(() => Tempo.crear(t)).toThrow(DatoInvalido);
  });

  it.each([
    'https://www.youtube.com/watch?v=abcdefghijk&t=10',
    'https://youtu.be/abcdefghijk?si=x',
    'https://m.youtube.com/live/abcdefghijk',
  ])('unifica el enlace %s', (enlace) => {
    expect(EnlaceYoutube.crear(enlace).url).toBe('https://www.youtube.com/watch?v=abcdefghijk');
  });
  it.each(['abcdefghijk', 'https://example.com/watch?v=abcdefghijk', 'https://youtube.com/watch'])(
    'rechaza el enlace %s',
    (enlace) => expect(() => EnlaceYoutube.crear(enlace)).toThrow(DatoInvalido),
  );
});
