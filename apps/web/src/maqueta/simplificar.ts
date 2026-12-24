/** Compara sin mayúsculas, tildes ni signos: "aqui ahora" encuentra "Aquí, ahora". */
export const simplificar = (texto: string): string =>
  texto
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
