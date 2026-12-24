import { describe, expect, it } from 'vitest';
import { normalizar } from '../../../../compartido/dominio/normalizar';
import { CancionDuplicada, DatoInvalido } from '../../dominio/errores';
import type { Autor } from '../../dominio/modelo/autor';
import { Cancion } from '../../dominio/modelo/cancion';
import { AsignarFondo } from './asignar-fondo';
import { CorregirDiapositiva } from './corregir-diapositiva';
import { CrearCancion } from './crear-cancion';
import { EditarCancion } from './editar-cancion';
import { EliminarCancion } from './eliminar-cancion';
import { ExportarCanciones } from './exportar-canciones';
import { ImportarCanciones } from './importar-canciones';
import { ListarCanciones } from './listar-canciones';
import { ObtenerCancion } from './obtener-cancion';

function preparar() {
  const filas = new Map<string, Cancion>();
  const personas = new Map<string, Autor>();
  // Copia al leer, como la base: un cambio sin guardar no debe verse.
  const copia = (c: Cancion) => Cancion.crear(c.id, c.datos);
  const canciones = {
    listar: async () => [...filas.values()].map(copia),
    buscarPorId: async (id: string) => {
      const fila = filas.get(id);
      return fila ? copia(fila) : null;
    },
    existeOtraIgual: async ({ id, datos }: Cancion) =>
      [...filas.values()].some(
        (c) =>
          c.id !== id &&
          c.datos.autorPrincipalId === datos.autorPrincipalId &&
          normalizar(c.datos.titulo) === normalizar(datos.titulo),
      ),
    eliminar: async (id: string) => void filas.delete(id),
    guardar: async (c: Cancion) => void filas.set(c.id, copia(c)),
  };
  const autores = {
    buscarPorNombre: async (nombre: string) =>
      [...personas.values()].find((a) => normalizar(a.nombre) === normalizar(nombre)) ?? null,
    buscarPorIds: async (ids: string[]) => [...personas.values()].filter((a) => ids.includes(a.id)),
    guardar: async (a: Autor) => void personas.set(a.id, a),
  };
  const crear = new CrearCancion(canciones, autores);
  return {
    personas,
    crear,
    eliminar: new EliminarCancion(canciones),
    exportar: new ExportarCanciones(canciones, autores),
    importar: new ImportarCanciones(crear),
    editar: new EditarCancion(canciones, autores),
    listar: new ListarCanciones(canciones, autores),
    obtener: new ObtenerCancion(canciones, autores),
    corregir: new CorregirDiapositiva(canciones),
    asignarFondo: new AsignarFondo(canciones),
  };
}

const escrita = {
  titulo: 'Abre los cielos',
  autor: 'Gateway',
  coautores: ['Julissa'],
  letra: '[Coro]\nuno\n\n[Puente]\ndos\n\n[Coro]',
  tonos: ['F', 'G'],
  tonoMujer: 'Bb',
  tonoHombre: 'Em',
  tempo: 97,
  fondo: 'aurora',
};

describe('Canciones', () => {
  it('crea y lista con los nombres de los autores', async () => {
    const { crear, listar } = preparar();
    const { id } = await crear.ejecutar(escrita);
    expect(await listar.ejecutar()).toMatchObject([
      { id, titulo: 'Abre los cielos', autor: 'Gateway', coautores: ['Julissa'], fondo: 'aurora' },
    ]);
  });

  it('edita reutilizando autores y borra los datos opcionales que no vienen', async () => {
    const { crear, editar, obtener, personas } = preparar();
    const { id } = await crear.ejecutar(escrita);
    const editada = { id, titulo: 'ABRE LOS CIELOS', autor: 'julissa', letra: '[Coro]\nuno' };
    expect(await editar.ejecutar(editada)).toBe(true);
    expect(await obtener.ejecutar(id)).toMatchObject({
      titulo: 'ABRE LOS CIELOS',
      autor: 'Julissa',
      coautores: [],
      tonos: [],
      tonoMujer: null,
      tonoHombre: null,
      tempo: null,
      fondo: null,
      letraTexto: '[Coro]\nuno',
    });
    expect(personas.size).toBe(2);
  });

  it('no permite duplicados al crear ni al editar', async () => {
    const { crear, editar } = preparar();
    await crear.ejecutar(escrita);
    await expect(crear.ejecutar({ ...escrita, titulo: 'ÁBRE los cielos' })).rejects.toThrow(
      CancionDuplicada,
    );
    const { id } = await crear.ejecutar({ ...escrita, titulo: 'Otra' });
    await expect(editar.ejecutar({ ...escrita, id })).rejects.toThrow(CancionDuplicada);
    expect(await editar.ejecutar({ ...escrita, id, titulo: 'otra' })).toBe(true);
  });

  it('detecta un autor nuevo escrito dos veces y no lo guarda', async () => {
    const { crear, personas } = preparar();
    await expect(
      crear.ejecutar({ ...escrita, autor: 'José', coautores: ['jose'] }),
    ).rejects.toThrow(DatoInvalido);
    expect(personas.size).toBe(0);
  });

  it('corrige una diapositiva y cambia el fondo sin tocar lo demás', async () => {
    const { crear, corregir, asignarFondo, obtener } = preparar();
    const { id } = await crear.ejecutar(escrita);
    await corregir.ejecutar({ id, seccion: 'Coro', indice: 0, lineas: ['UNO'] });
    await asignarFondo.ejecutar({ id });
    expect(await obtener.ejecutar(id)).toMatchObject({
      tonos: ['F', 'G'],
      tonoMujer: 'Bb',
      tonoHombre: 'Em',
      fondo: null,
      letraTexto: escrita.letra.replace('uno', 'UNO'),
    });
  });

  it('avisa si la canción no existe', async () => {
    const { editar, corregir, asignarFondo, obtener } = preparar();
    const id = 'no-existe';
    expect(await obtener.ejecutar(id)).toBeNull();
    expect(await editar.ejecutar({ ...escrita, id })).toBe(false);
    expect(await corregir.ejecutar({ id, seccion: 'Coro', indice: 0, lineas: ['a'] })).toBe(false);
    expect(await asignarFondo.ejecutar({ id })).toBe(false);
  });

  it('lo exportado se importa igual en otra computadora, y repetirlo no duplica', async () => {
    const origen = preparar();
    const { id } = await origen.crear.ejecutar(escrita);
    await origen.crear.ejecutar({ ...escrita, titulo: 'No elegida' });
    const { canciones } = await origen.exportar.ejecutar([id]);

    const destino = preparar();
    expect(await destino.importar.ejecutar(canciones)).toMatchObject({ creadas: 1 });
    const [copia] = await destino.listar.ejecutar();
    expect(copia).toEqual({ ...(await origen.obtener.ejecutar(id)), id: copia?.id, fondo: null });
    expect(await destino.importar.ejecutar(canciones)).toEqual({
      creadas: 0,
      repetidas: ['Abre los cielos'],
      rechazadas: [],
    });
  });

  it('importa las válidas aunque otra tenga un problema', async () => {
    const { importar } = preparar();
    const resultado = await importar.ejecutar([{ ...escrita, tonos: ['Z'] }, escrita]);
    expect(resultado.creadas).toBe(1);
    expect(resultado.rechazadas).toMatchObject([{ titulo: 'Abre los cielos' }]);
    expect(await importar.ejecutar([{ ...escrita, tonoMujer: 'DB' }])).toMatchObject({
      creadas: 0,
      rechazadas: [{ titulo: 'Abre los cielos' }],
    });
  });

  it('elimina una sola vez', async () => {
    const { crear, eliminar, listar } = preparar();
    const { id } = await crear.ejecutar(escrita);
    expect(await eliminar.ejecutar(id)).toBe(true);
    expect(await listar.ejecutar()).toEqual([]);
    expect(await eliminar.ejecutar(id)).toBe(false);
  });
});
