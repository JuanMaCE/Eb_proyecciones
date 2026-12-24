import { Injectable } from '@nestjs/common';
import type { Pantalla } from '../../dominio/modelo/pantalla';
import type { RepositorioDePantalla } from '../../dominio/puertos/repositorio-de-pantalla';

/**
 * En memoria a propósito: proyectar no debe depender de PostgreSQL.
 * Si la API se reinicia, el operador abierto vuelve a enviar lo que tiene.
 */
@Injectable()
export class RepositorioDePantallaEnMemoria implements RepositorioDePantalla {
  private pantalla: Pantalla | null = null;

  async obtener(): Promise<Pantalla | null> {
    return this.pantalla;
  }

  async guardar(pantalla: Pantalla): Promise<void> {
    this.pantalla = pantalla;
  }
}
