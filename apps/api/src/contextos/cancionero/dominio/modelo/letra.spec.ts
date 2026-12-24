import { describe, expect, it } from 'vitest';
import { LetraInvalida } from '../errores';
import { Letra } from './letra';

const TEXTO = `[Estrofa 1]
uno
dos

tres

[Coro]
cuatro

[Coro 2]
cinco

[Coro]`;

describe('Letra', () => {
  it('separa secciones y diapositivas, y guarda las repeticiones solo en el orden', () => {
    expect(Letra.desdeTexto(TEXTO).contenido).toEqual({
      secciones: [
        { nombre: 'Estrofa 1', diapositivas: [['uno', 'dos'], ['tres']] },
        { nombre: 'Coro', diapositivas: [['cuatro']] },
        { nombre: 'Coro 2', diapositivas: [['cinco']] },
      ],
      orden: ['Estrofa 1', 'Coro', 'Coro 2', 'Coro'],
    });
  });

  it('reparte los bloques largos en diapositivas de dos líneas', () => {
    expect(Letra.desdeTexto('[Coro]\nuno\ndos\ntres').contenido.secciones[0]?.diapositivas).toEqual([
      ['uno', 'dos'],
      ['tres'],
    ]);
  });

  it('vuelve al mismo texto', () => {
    expect(Letra.desdeTexto(TEXTO).aTexto()).toBe(TEXTO);
  });

  it('tolera saltos de Windows, espacios y diferencias de mayúsculas o tildes en las marcas', () => {
    const letra = Letra.desdeTexto('[Estribillo Único]\r\n  uno \r\n\r\n\r\ndos\r\n[estribillo unico]');
    expect(letra.contenido).toEqual({
      secciones: [{ nombre: 'Estribillo Único', diapositivas: [['uno'], ['dos']] }],
      orden: ['Estribillo Único', 'Estribillo Único'],
    });
  });

  it('corrige una diapositiva sin alterar las demás ni la letra original', () => {
    const letra = Letra.desdeTexto(TEXTO);
    const corregida = letra.corregirDiapositiva({ seccion: 'Estrofa 1', indice: 1 }, [' TRES ', '']);
    expect(corregida.aTexto()).toBe(TEXTO.replace('tres', 'TRES'));
    expect(letra.aTexto()).toBe(TEXTO);
  });

  it.each([
    ['sin líneas', 'Coro', 0, [' ']],
    ['con demasiadas líneas', 'Coro', 0, ['a', 'b', 'c']],
    ['con una marca', 'Coro', 0, ['[Puente]']],
    ['de otra sección', 'Puente', 0, ['a']],
    ['fuera de la sección', 'Coro', 1, ['a']],
  ])('rechaza corregir una diapositiva %s', (_caso, seccion, indice, lineas) => {
    const letra = Letra.desdeTexto(TEXTO);
    expect(() => letra.corregirDiapositiva({ seccion, indice }, lineas)).toThrow(LetraInvalida);
  });

  it('acepta una sección copiada con la misma letra como repetición', () => {
    expect(Letra.desdeTexto('[Coro]\nuno\n[Coro]\nuno').contenido.secciones).toHaveLength(1);
  });

  it.each([
    ['vacía', '  \n '],
    ['sin marca inicial', 'uno\n[Coro]\ndos'],
    ['repite una sección inexistente', '[Coro]\nuno\n[Puente]'],
    ['misma marca con letra distinta', '[Coro]\nuno\n[Coro]\ndos'],
  ])('rechaza una letra %s', (_caso, texto) => {
    expect(() => Letra.desdeTexto(texto)).toThrow(LetraInvalida);
  });
});
