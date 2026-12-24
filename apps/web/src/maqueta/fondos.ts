import type { CSSProperties } from 'react';

export interface Fondo {
  id: string;
  nombre: string;
  /** Fondos incluidos: animados con CSS, no se pueden eliminar. */
  estilo?: CSSProperties;
  /** Fondos agregados. La miniatura evita reproducir el video en cada diapositiva. */
  archivo?: { tipo: 'imagen' | 'video'; url: string; miniatura: string };
}

const incluido = (
  nombre: string,
  base: string,
  luz1: string,
  luz2: string,
  luz3: string,
): Fondo => ({
  id: nombre.toLowerCase(),
  nombre,
  estilo: { '--base': base, '--luz-1': luz1, '--luz-2': luz2, '--luz-3': luz3 } as CSSProperties,
});

export const fondoInicial = incluido('Cascada', '#050e22', '#1a429c', '#112a63', '#2f63c9');

export const fondosIncluidos: Fondo[] = [
  fondoInicial,
  incluido('Aurora', '#071a2e', '#12796f', '#3a3fa8', '#1c9c7a'),
  incluido('Brasas', '#240a12', '#a8321f', '#6b1746', '#c96a1c'),
  incluido('Atardecer', '#25113c', '#8a2f74', '#4a2a98', '#c4553f'),
];

/** Si el fondo ya no existe, usa el inicial. */
export const buscarFondo = (fondos: Fondo[], id: string): Fondo =>
  fondos.find((f) => f.id === id) ?? fondoInicial;

const evento = (objetivo: HTMLElement, nombre: string) =>
  new Promise<void>((resolver, rechazar) => {
    objetivo.addEventListener(nombre, () => resolver(), { once: true });
    objetivo.addEventListener('error', () => rechazar(new Error('No se pudo abrir')), {
      once: true,
    });
  });

function dibujarMiniatura(origen: CanvasImageSource, ancho: number, alto: number): Promise<Blob> {
  const lienzo = document.createElement('canvas');
  lienzo.width = 640;
  lienzo.height = Math.max(1, Math.round((640 * alto) / ancho));
  lienzo.getContext('2d')?.drawImage(origen, 0, 0, lienzo.width, lienzo.height);
  return new Promise((resolver, rechazar) => {
    lienzo.toBlob((b) => (b ? resolver(b) : rechazar(new Error())), 'image/jpeg', 0.8);
  });
}

async function crearMiniatura(archivo: File, url: string): Promise<Blob> {
  if (archivo.type.startsWith('image/')) {
    const imagen = new Image();
    imagen.src = url;
    await imagen.decode();
    return dibujarMiniatura(imagen, imagen.naturalWidth, imagen.naturalHeight);
  }
  if (!archivo.type.startsWith('video/')) throw new Error('Tipo no admitido');

  const video = document.createElement('video');
  video.muted = true;
  video.preload = 'auto';
  const listo = evento(video, 'loadeddata');
  video.src = url;
  await listo;
  // Un archivo solo de audio también "abre", pero no tiene imagen.
  if (!video.videoWidth) throw new Error('Sin imagen');
  // El primer cuadro suele ser negro.
  const enPosicion = evento(video, 'seeked');
  video.currentTime = Math.min(1, (video.duration || 0) / 2);
  await enPosicion;
  const miniatura = await dibujarMiniatura(video, video.videoWidth, video.videoHeight);
  video.removeAttribute('src');
  video.load();
  return miniatura;
}

/** Abre el archivo antes de enviarlo: si este navegador no puede, tampoco podrá proyectarlo. */
export async function prepararFondo(archivo: File): Promise<{ nombre: string; miniatura: Blob }> {
  const url = URL.createObjectURL(archivo);
  try {
    const miniatura = await crearMiniatura(archivo, url);
    return { nombre: archivo.name.replace(/\.[^.]+$/, '').replace(/_+/g, ' '), miniatura };
  } catch {
    throw new Error('No se puede abrir. Usa JPG, PNG, WebP, MP4 o WebM.');
  } finally {
    URL.revokeObjectURL(url);
  }
}
