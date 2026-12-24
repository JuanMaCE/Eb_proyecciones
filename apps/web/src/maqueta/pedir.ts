/** Llama a la API y convierte sus errores en mensajes que se pueden mostrar. */
export async function pedir(ruta: string, opciones?: RequestInit): Promise<Response> {
  const respuesta = await fetch(ruta, opciones);
  if (respuesta.ok) return respuesta;
  const cuerpo = (await respuesta.json().catch(() => null)) as { message?: string } | null;
  throw new Error(cuerpo?.message ?? 'El servidor no pudo completar la acción');
}

export const enviarJson = (
  ruta: string,
  method: 'POST' | 'PUT',
  cuerpo: unknown,
  limiteMs = 8000,
) =>
  pedir(ruta, {
    method,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(cuerpo),
    // Sin límite, un corte de red dejaría esperando a los cambios siguientes.
    signal: AbortSignal.timeout(limiteMs),
  });
