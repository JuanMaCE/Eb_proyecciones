import { ReferenciaInvalida } from '../errores';

/** Capítulos de cada libro. Evita gastar consultas en pasajes que no existen. */
const CAPITULOS: Record<string, number> = {
  GEN: 50, EXO: 40, LEV: 27, NUM: 36, DEU: 34, JOS: 24, JDG: 21, RUT: 4,
  '1SA': 31, '2SA': 24, '1KI': 22, '2KI': 25, '1CH': 29, '2CH': 36, EZR: 10, NEH: 13,
  EST: 10, JOB: 42, PSA: 150, PRO: 31, ECC: 12, SOL: 8, ISA: 66, JER: 52,
  LAM: 5, EZE: 48, DAN: 12, HOS: 14, JOE: 3, AMO: 9, OBA: 1, JON: 4,
  MIC: 7, NAH: 3, HAB: 3, ZEP: 3, HAG: 2, ZEC: 14, MAL: 4, MAT: 28,
  MAR: 16, LUK: 24, JOH: 21, ACT: 28, ROM: 16, '1CO': 16, '2CO': 13, GAL: 6,
  EPH: 6, PHI: 4, COL: 4, '1TH': 5, '2TH': 3, '1TI': 6, '2TI': 4, TIT: 3,
  PHM: 1, HEB: 13, JAM: 5, '1PE': 5, '2PE': 3, '1JO': 5, '2JO': 1, '3JO': 1,
  JUD: 1, REV: 22,
};

export interface Referencia {
  libro: string;
  capitulo: number;
}

export function crearReferencia(libro: string, capitulo: number): Referencia {
  const ultimo = Object.hasOwn(CAPITULOS, libro) ? CAPITULOS[libro] : undefined;
  if (!ultimo) throw new ReferenciaInvalida('Ese libro no existe');
  if (!Number.isInteger(capitulo) || capitulo < 1 || capitulo > ultimo) {
    throw new ReferenciaInvalida('Ese capítulo no existe');
  }
  return { libro, capitulo };
}
