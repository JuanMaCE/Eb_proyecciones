import { describe, expect, it } from 'vitest';
import { CapituloNoDisponible, FuenteInaccesible, ReferenciaInvalida } from '../../dominio/errores';
import type { Referencia } from '../../dominio/modelo/referencia';
import type { CapituloGuardado } from '../../dominio/puertos/repositorio-de-capitulos';
import { BibliasEnArchivos } from '../../infraestructura/archivos/biblias-en-archivos';
import { ObtenerCapitulo } from './obtener-capitulo';

const DIA = 24 * 60 * 60 * 1000;
const JUAN_3 = { version: 'ntv', libro: 'JOH', capitulo: 3 };

function preparar() {
  const filas = new Map<string, CapituloGuardado>();
  const avisos: string[] = [];
  const estado = { ahora: 0, pedidos: 0, falla: null as Error | null };
  const clave = (v: string, r: Referencia) => `${v} ${r.libro} ${r.capitulo}`;
  const servicio = {
    configurado: true,
    pedir: async () => {
      estado.pedidos++;
      if (estado.falla) throw estado.falla;
      const texto = `texto ${estado.pedidos}`;
      return { versiculos: [{ numero: 1, hasta: 1, texto }], aviso: '©', comprobante: 'c' };
    },
    avisarUso: (c: string) => void avisos.push(c),
  };
  const copias = {
    buscar: async (v: string, r: Referencia) => filas.get(clave(v, r)) ?? null,
    guardar: async (v: string, r: Referencia, c: CapituloGuardado) => void filas.set(clave(v, r), c),
    eliminar: async (v: string, r: Referencia) => void filas.delete(clave(v, r)),
    eliminarAnterioresA: async (fecha: Date) => {
      for (const [k, c] of filas) if (c.obtenidoEn < fecha) filas.delete(k);
    },
  };
  const caso = new ObtenerCapitulo(
    new BibliasEnArchivos(),
    servicio,
    copias,
    () => new Date(estado.ahora),
  );
  const texto = async () => (await caso.ejecutar(JUAN_3)).versiculos[0]?.texto;
  return { caso, texto, filas, avisos, estado };
}

describe('ObtenerCapitulo', () => {
  it('lee las versiones locales completas sin usar internet', async () => {
    const { caso, estado } = preparar();
    for (const version of ['rv1909', 'vbl']) {
      const juan = await caso.ejecutar({ ...JUAN_3, version });
      expect(juan.versiculos).toHaveLength(36);
      expect(juan.aviso).not.toBe('');
      const ultimo = await caso.ejecutar({ version, libro: 'REV', capitulo: 22 });
      expect(ultimo.versiculos.at(-1)?.numero).toBe(21);
    }
    expect(estado.pedidos).toBe(0);
  });

  it('pide una sola vez y avisa cada uso', async () => {
    const { texto, avisos, estado } = preparar();
    expect([await texto(), await texto()]).toEqual(['texto 1', 'texto 1']);
    expect(estado.pedidos).toBe(1);
    expect(avisos).toEqual(['c', 'c']);
  });

  it('renueva a los 15 días, y sin internet usa la copia hasta los 30', async () => {
    const { texto, filas, estado } = preparar();
    await texto();
    estado.ahora = 16 * DIA;
    expect(await texto()).toBe('texto 2');
    estado.falla = new FuenteInaccesible('sin internet');
    estado.ahora = 45 * DIA;
    expect(await texto()).toBe('texto 2');
    estado.ahora = 47 * DIA;
    await expect(texto()).rejects.toThrow(FuenteInaccesible);
    expect(filas.size).toBe(0);
  });

  it('borra la copia si el servicio retiró el capítulo', async () => {
    const { texto, filas, estado } = preparar();
    await texto();
    estado.ahora = 16 * DIA;
    estado.falla = new CapituloNoDisponible('retirado');
    await expect(texto()).rejects.toThrow(CapituloNoDisponible);
    expect(filas.size).toBe(0);
  });

  it.each([
    { version: 'rvr1960' },
    { libro: 'XXX' },
    { libro: 'constructor' },
    { capitulo: 22 },
    { capitulo: 0 },
  ])('rechaza %o sin gastar consultas', async (cambio) => {
    const { caso, estado } = preparar();
    await expect(caso.ejecutar({ ...JUAN_3, ...cambio })).rejects.toThrow(ReferenciaInvalida);
    expect(estado.pedidos).toBe(0);
  });
});
