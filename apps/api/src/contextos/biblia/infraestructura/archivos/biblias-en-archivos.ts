import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { promisify } from 'node:util';
import { gunzip } from 'node:zlib';
import { Injectable } from '@nestjs/common';
import { type Capitulo, crearCapitulo, type Versiculo } from '../../dominio/modelo/capitulo';
import type { Referencia } from '../../dominio/modelo/referencia';
import type { BibliasLocales } from '../../dominio/puertos/biblias-locales';

const CARPETA = resolve('biblias');
const descomprimir = promisify(gunzip);

const AVISOS: Record<string, string> = {
  rv1909: 'Reina-Valera 1909. Dominio público.',
  vbl: 'Versión Biblia Libre © 2025 Jonathan Gallagher. Licencia CC BY-SA 4.0.',
};

type Libros = Map<string, Versiculo[]>;

/** En archivos a propósito: así funcionan sin internet y también si PostgreSQL falla. */
@Injectable()
export class BibliasEnArchivos implements BibliasLocales {
  private readonly abiertas = new Map<string, Promise<Libros>>();

  async leer(version: string, { libro, capitulo }: Referencia): Promise<Capitulo> {
    let abierta = this.abiertas.get(version);
    if (!abierta) {
      abierta = abrir(version);
      this.abiertas.set(version, abierta);
      // Un fallo no debe quedar recordado.
      abierta.catch(() => this.abiertas.delete(version));
    }
    const versiculos = (await abierta).get(`${libro} ${capitulo}`) ?? [];
    return crearCapitulo(versiculos, AVISOS[version] ?? '');
  }
}

async function abrir(version: string): Promise<Libros> {
  const texto = (await descomprimir(await readFile(resolve(CARPETA, `${version}.txt.gz`)))).toString();
  const libros: Libros = new Map();
  for (const [, capitulo = '', numero, contenido = ''] of texto.matchAll(/^(\w{3} \d+):(\d+) (.+)$/gm)) {
    const versiculo = { numero: Number(numero), hasta: Number(numero), texto: contenido };
    const lista = libros.get(capitulo);
    if (lista) lista.push(versiculo);
    else libros.set(capitulo, [versiculo]);
  }
  return libros;
}
