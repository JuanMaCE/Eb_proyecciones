import { describe, expect, it } from 'vitest';
import { FondoInvalido } from '../errores';
import { Fondo } from './fondo';

const ID = '1a2b3c4d-0000-4000-8000-000000000000';

describe('Fondo', () => {
  it('guarda los videos y las imágenes en carpetas distintas', () => {
    const video = Fondo.crear(ID, { nombre: ' Olas  del Mar ', mime: 'video/mp4' });
    expect(video.datos).toEqual({
      nombre: 'Olas del Mar',
      tipo: 'video',
      ubicacion: 'videos/olas-del-mar-1a2b3c4d.mp4',
    });
    const imagen = Fondo.crear(ID, { nombre: 'Cruz', mime: 'image/jpeg' });
    expect(imagen.datos.ubicacion).toBe('imagenes/cruz-1a2b3c4d.jpg');
  });

  it('nunca deja que el nombre elija otra carpeta', () => {
    const ubicacion = (nombre: string) =>
      Fondo.crear(ID, { nombre, mime: 'video/webm' }).datos.ubicacion;
    expect(ubicacion('../../etc/Contraseña')).toBe('videos/etc-contrasena-1a2b3c4d.webm');
    expect(ubicacion('祈り')).toBe('videos/fondo-1a2b3c4d.webm');
  });

  it.each([
    ['', 'video/mp4'],
    ['Logo', 'image/svg+xml'],
    ['Nota', 'text/plain'],
    ['Truco', 'constructor'],
  ])('rechaza nombre "%s" con formato %s', (nombre, mime) => {
    expect(() => Fondo.crear(ID, { nombre, mime })).toThrow(FondoInvalido);
  });
});
