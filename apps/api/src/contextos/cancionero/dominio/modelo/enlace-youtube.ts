import { ObjetoDeValor } from '../../../../compartido/dominio/objeto-de-valor';
import { DatoInvalido } from '../errores';

/** Acepta las formas habituales de enlace y guarda siempre la misma. */
export class EnlaceYoutube extends ObjetoDeValor<{ videoId: string }> {
  static crear(enlace: string): EnlaceYoutube {
    const videoId = extraerVideoId(enlace.trim());
    if (!videoId || !/^[\w-]{11}$/.test(videoId)) {
      throw new DatoInvalido(`Enlace de YouTube inválido: "${enlace}"`);
    }
    return new EnlaceYoutube({ videoId });
  }

  get url(): string {
    return `https://www.youtube.com/watch?v=${this.props.videoId}`;
  }
}

function extraerVideoId(enlace: string): string | null | undefined {
  if (!URL.canParse(enlace)) return null;
  const url = new URL(enlace);
  const host = url.hostname.replace(/^(www|m|music)\./, '');
  if (host === 'youtu.be') return url.pathname.split('/')[1];
  if (host !== 'youtube.com') return null;
  if (url.pathname === '/watch') return url.searchParams.get('v');
  return /^\/(?:shorts|live|embed)\/([^/]+)/.exec(url.pathname)?.[1];
}
