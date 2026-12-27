import type { Versiculo } from '../../dominio/modelo/capitulo';

/** Árbol que entrega API.Bible: párrafos con textos, y cada texto sabe de qué versículo es. */
export interface Nodo {
  type?: string;
  name?: string;
  text?: string;
  attrs?: { verseId?: string };
  items?: Nodo[];
}

/** Une los trozos de cada versículo. Lo que no pertenece a ninguno (títulos) se descarta. */
export function leerContenido(contenido: Nodo[]): Versiculo[] {
  const versiculos = new Map<string, Versiculo>();
  let parrafoNuevo = false;

  const recorrer = (nodo: Nodo): void => {
    // Es el número impreso, no parte del texto.
    if (nodo.name === 'verse') return;
    if (nodo.name === 'para') parrafoNuevo = true;
    const id = nodo.attrs?.verseId;
    if (nodo.text && id) {
      // "JHN.3.16", o "PSA.23.1-PSA.23.3" si la traducción los une.
      const [numero = 0, hasta = numero] = id.split('-').map((v) => Number(v.split('.')[2]));
      const versiculo = versiculos.get(id) ?? { numero, hasta, texto: '' };
      versiculo.texto += (parrafoNuevo ? ' ' : '') + nodo.text;
      versiculos.set(id, versiculo);
      parrafoNuevo = false;
    }
    nodo.items?.forEach(recorrer);
  };
  contenido.forEach(recorrer);
  return [...versiculos.values()];
}
