import { describe, expect, it } from 'vitest';
import { PantallaInvalida } from '../../dominio/errores';
import type { EstadoDePantalla, Pantalla } from '../../dominio/modelo/pantalla';
import { RepositorioDePantallaEnMemoria } from '../../infraestructura/memoria/repositorio-de-pantalla.memoria';
import { CambiarPantalla } from './cambiar-pantalla';
import { ConsultarPantalla } from './consultar-pantalla';

const estado: EstadoDePantalla = {
  contenido: { origen: { tipo: 'cancion', cancionId: 'a', diapositiva: 2 }, lineas: ['uno'] },
  fondoId: 'aurora',
  negro: false,
  sinLetra: false,
  logo: false,
};

const versiculo: EstadoDePantalla = {
  ...estado,
  contenido: {
    origen: { tipo: 'versiculo', version: 'ntv', libro: 'JOH', capitulo: 3, versiculo: 16, parte: 0 },
    lineas: ['uno'],
    pie: { cita: 'Juan 3:16 · NTV', aviso: '©' },
  },
};

function preparar() {
  const enviados: EstadoDePantalla[] = [];
  const transmisor = {
    transmitir: (p: Pantalla) => void enviados.push(p.estado),
    contarProyectores: () => 1,
  };
  const repositorio = new RepositorioDePantallaEnMemoria();
  return {
    enviados,
    cambiar: new CambiarPantalla(repositorio, transmisor),
    consultar: new ConsultarPantalla(repositorio, transmisor),
  };
}

describe('Pantalla', () => {
  it('recuerda el último estado y transmite cada cambio', async () => {
    const { enviados, cambiar, consultar } = preparar();
    expect(await consultar.ejecutar()).toEqual({ pantalla: null, proyectores: 1 });
    await cambiar.ejecutar(estado);
    await cambiar.ejecutar({ ...estado, negro: true });
    expect((await consultar.ejecutar()).pantalla).toEqual({ ...estado, negro: true });
    expect(enviados).toEqual([estado, { ...estado, negro: true }]);
  });

  it('muestra un versículo con su cita y su aviso', async () => {
    const { enviados, cambiar } = preparar();
    await cambiar.ejecutar(versiculo);
    expect(enviados).toEqual([versiculo]);
  });

  it.each([
    ['con un versículo sin aviso', { ...versiculo, contenido: { ...versiculo.contenido!, pie: undefined } }],
    ['sin texto', { ...estado, contenido: { ...estado.contenido!, lineas: [' '] } }],
    ['con un fondo inválido', { ...estado, fondoId: '../x' }],
  ])('un cambio %s no llega al público', async (_caso, invalido) => {
    const { enviados, cambiar, consultar } = preparar();
    await cambiar.ejecutar(estado);
    await expect(cambiar.ejecutar(invalido)).rejects.toThrow(PantallaInvalida);
    expect((await consultar.ejecutar()).pantalla).toEqual(estado);
    expect(enviados).toHaveLength(1);
  });
});
