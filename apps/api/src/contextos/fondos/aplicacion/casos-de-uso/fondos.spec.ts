import { describe, expect, it } from 'vitest';
import type { Fondo } from '../../dominio/modelo/fondo';
import { AgregarFondo } from './agregar-fondo';
import { EliminarFondo } from './eliminar-fondo';

function preparar(fallaLaBase = false) {
  const filas = new Map<string, Fondo>();
  const disco = new Set<string>();
  const fondos = {
    listar: async () => [...filas.values()],
    buscarPorId: async (id: string) => filas.get(id) ?? null,
    agregar: async (f: Fondo) => {
      if (fallaLaBase) throw new Error('sin conexión');
      filas.set(f.id, f);
    },
    eliminar: async (id: string) => void filas.delete(id),
  };
  const almacen = {
    guardar: async (_: string, ubicacion: string) => void disco.add(ubicacion),
    eliminar: async (ubicacion: string) => void disco.delete(ubicacion),
  };
  return {
    filas,
    disco,
    agregar: new AgregarFondo(fondos, almacen),
    eliminar: new EliminarFondo(fondos, almacen),
  };
}

const entrada = { nombre: 'Olas', mime: 'video/mp4', archivo: '/tmp/a', miniatura: '/tmp/b' };

describe('Guardado de fondos', () => {
  it('agrega y elimina el registro junto con sus dos archivos', async () => {
    const { filas, disco, agregar, eliminar } = preparar();
    const fondo = await agregar.ejecutar(entrada);
    expect([...disco]).toEqual([fondo.datos.ubicacion, fondo.miniatura]);
    expect(await eliminar.ejecutar(fondo.id)).toBe(true);
    expect([filas.size, disco.size]).toEqual([0, 0]);
    expect(await eliminar.ejecutar(fondo.id)).toBe(false);
  });

  it('no deja archivos sueltos si la base falla', async () => {
    const { disco, agregar } = preparar(true);
    await expect(agregar.ejecutar(entrada)).rejects.toThrow('sin conexión');
    expect(disco.size).toBe(0);
  });
});
