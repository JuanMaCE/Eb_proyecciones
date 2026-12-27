import { expect, it } from 'vitest';
import { leerContenido, type Nodo } from './leer-contenido';

const texto = (text: string, verseId?: string): Nodo => ({ type: 'text', text, attrs: { verseId } });
const para = (...items: Nodo[]): Nodo => ({ type: 'tag', name: 'para', items });

it('une los trozos de cada versículo y omite números y títulos', () => {
  const contenido = [
    para(texto('Salmo de David.')),
    para(
      { name: 'verse', items: [{ text: '1' }] },
      texto('El S', 'PSA.23.1'),
      { name: 'char', items: [texto('eñor', 'PSA.23.1')] },
      texto(' es mi pastor,', 'PSA.23.1'),
    ),
    para(texto('nada me faltará.', 'PSA.23.1')),
    para(texto('En verdes pastos', 'PSA.23.2-PSA.23.3')),
  ];
  expect(leerContenido(contenido)).toEqual([
    { numero: 1, hasta: 1, texto: ' El Señor es mi pastor, nada me faltará.' },
    { numero: 2, hasta: 3, texto: ' En verdes pastos' },
  ]);
});
