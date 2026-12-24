import { Injectable, type MessageEvent } from '@nestjs/common';
import { defer, finalize, interval, map, merge, type Observable, ReplaySubject } from 'rxjs';
import type { EstadoDePantalla, Pantalla } from '../../dominio/modelo/pantalla';
import type { TransmisorDePantalla } from '../../dominio/puertos/transmisor-de-pantalla';

/** Permite al proyector notar un corte de red que no cierra la conexión. */
const LATIDO_MS = 10_000;

@Injectable()
export class TransmisorDePantallaSse implements TransmisorDePantalla {
  /** Quien se conecta recibe de inmediato lo último transmitido. */
  private readonly cambios = new ReplaySubject<EstadoDePantalla>(1);
  private proyectores = 0;

  transmitir(pantalla: Pantalla): void {
    this.cambios.next(pantalla.estado);
  }

  contarProyectores(): number {
    return this.proyectores;
  }

  conectar(): Observable<MessageEvent> {
    return defer(() => {
      this.proyectores++;
      return merge(
        this.cambios.pipe(map((data) => ({ type: 'pantalla', data }))),
        interval(LATIDO_MS).pipe(map(() => ({ type: 'latido', data: '-' }))),
      ).pipe(finalize(() => void this.proyectores--));
    });
  }
}
