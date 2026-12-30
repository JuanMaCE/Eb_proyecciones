import { beforeEach, describe, expect, it } from 'vitest';
import type { Lista } from '../../dominio/modelo/lista';
import type { CancionConocida } from '../../dominio/modelo/plan-de-hoja';
import { leerCsv } from '../../infraestructura/google/leer-csv';
import { GuardarLista } from './guardar-lista';
import { SincronizarConHoja } from './sincronizar-con-hoja';

const HOJA = `,,,,,
,ALABANZA 2027,,,,
,FECHA,LISTADO DE CANTOS,NOTA MUSICAL,INTÉRPRETE,
,3 enero,Este es el día ,F,,"Nota, con coma"
,,Lavado ,B,,
,,Ya no soy esclavo ,Bb,,
,,No existe,D,,
,10-ene,,,,
,Por definir,Lavado,,,
,17-ene,Este es el dia,F,Lakewood Music y otros,`;

const cancion = (id: string, titulo: string, autor: string): CancionConocida => ({
  id,
  titulo,
  autores: [autor],
});

let hoja: string;
let canciones: CancionConocida[];
let filas: Map<string, Lista>;
let nombres: Map<string, string>;
let sincronizar: SincronizarConHoja;
let guardar: GuardarLista;

const ids = (fecha: string) => filas.get(fecha)?.elementos.map((e) => e.cancionId);
const aMano = (fecha: string, ...de: string[]) =>
  guardar.ejecutar({ fecha, elementos: de.map((cancionId) => ({ tipo: 'cancion', cancionId })) });

beforeEach(() => {
  hoja = HOJA;
  canciones = [
    cancion('dia-p', 'Este Es el Día', 'Planetshakers'),
    cancion('dia-l', 'Este Es el Día', 'Lakewood Music'),
    cancion('lavado', 'Lavado', 'Elevation Worship'),
    cancion('esclavo', 'Ya No Soy Esclavo del Temor', 'Julio Melgar'),
  ];
  filas = new Map();
  nombres = new Map();
  const aplicadas = new Map<string, string[]>();
  const listas = {
    listar: async () => [...filas.values()],
    buscarPorFecha: async (f: { valor: string }) => filas.get(f.valor) ?? null,
    guardar: async (l: Lista) => void filas.set(l.fecha.valor, l),
  };
  guardar = new GuardarLista(listas);
  sincronizar = new SincronizarConHoja(
    { configurada: true, leer: async () => [leerCsv(hoja), [['Hoja1']]] },
    {
      canciones: async () => canciones,
      aplicadas: async () => new Map(aplicadas),
      marcarAplicada: async (f, c) => void aplicadas.set(f, c),
      nombres: async () => nombres,
      recordarNombre: async (n, c) => void nombres.set(n, c),
    },
    listas,
    guardar,
  );
});

describe('SincronizarConHoja', () => {
  it('arma las listas y avisa lo que falta o es dudoso', async () => {
    const r = await sincronizar.ejecutar('2026-12-28');
    expect(ids('2027-01-03')).toEqual(['lavado', 'esclavo']);
    expect(ids('2027-01-17')).toEqual(['dia-l']);
    expect(filas.size).toBe(2);
    expect(r.ilegibles).toEqual(['Por definir']);
    expect(
      r.fechas[0]?.pendientes.map((p) => [p.nombre, p.opciones.map((o) => o.id)]),
    ).toEqual([
      ['Este es el día', ['dia-p', 'dia-l']],
      ['No existe', []],
    ]);
    expect((await sincronizar.ejecutar('2026-12-28')).actualizada).toBe(false);
  });

  it('pone en su lugar lo que se elige o se agrega después', async () => {
    await sincronizar.ejecutar('2026-12-28');
    nombres.set('este es el dia', 'dia-p');
    canciones.push(cancion('nueva', 'No Existe', 'Alguien'));
    const r = await sincronizar.ejecutar('2026-12-28');
    expect(ids('2027-01-03')).toEqual(['dia-p', 'lavado', 'esclavo', 'nueva']);
    expect(r.fechas[0]?.pendientes).toEqual([]);
  });

  it('respeta lo cambiado a mano hasta que se vacía la lista', async () => {
    await sincronizar.ejecutar('2026-12-28');
    await aMano('2027-01-03', 'esclavo');
    expect((await sincronizar.ejecutar('2026-12-28')).fechas[0]?.manual).toBe(true);
    expect(ids('2027-01-03')).toEqual(['esclavo']);
    await aMano('2027-01-03');
    await sincronizar.ejecutar('2026-12-28');
    expect(ids('2027-01-03')).toEqual(['lavado', 'esclavo']);
  });

  it('no toca fechas pasadas', async () => {
    await sincronizar.ejecutar('2027-01-04');
    expect(ids('2027-01-03')).toBeUndefined();
  });

  it('sin año en la hoja usa la fecha más cercana', async () => {
    hoja = HOJA.replace(' 2027', '');
    await sincronizar.ejecutar('2026-12-28');
    expect([...filas.keys()]).toEqual(['2027-01-03', '2027-01-17']);
  });
});
