/** Para comparar nombres sin distinguir mayúsculas ni tildes, como normalizar() en PostgreSQL. */
export const normalizar = (texto: string): string =>
  texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
