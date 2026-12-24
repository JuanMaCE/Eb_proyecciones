import { describe, expect, it } from 'vitest';
import type { Elemento, Lista } from '../../dominio/modelo/lista';
import { GuardarLista } from './guardar-lista';
import { ObtenerListas } from './obtener-listas';

const cancion = (cancionId: string): Elemento => ({ tipo: 'cancion', cancionId });

describe('Listas', () => {
  it('crea la lista de una fecha y después reutiliza la misma', async () => {
    const filas = new Map<string, Lista>();
    const repositorio = {
      listar: async () => [...filas.values()],
      buscarPorFecha: async (f: { valor: string }) =>
        [...filas.values()].find((l) => l.fecha.valor === f.valor) ?? null,
      guardar: async (l: Lista) => void filas.set(l.id, l),
    };
    const guardar = new GuardarLista(repositorio);
    const obtener = new ObtenerListas(repositorio);

    await guardar.ejecutar({ fecha: '2026-12-24', elementos: [cancion('a'), cancion('b')] });
    const [primera] = await obtener.ejecutar();
    await guardar.ejecutar({ fecha: '2026-12-24', elementos: [cancion('b')] });

    expect(await obtener.ejecutar()).toEqual([
      { id: primera?.id, fecha: '2026-12-24', elementos: [cancion('b')] },
    ]);
  });
});
