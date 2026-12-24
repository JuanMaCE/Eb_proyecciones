/** Encabezados que el navegador usa para subir archivos y pedir videos por partes. */
const DE_IDA = ['content-type', 'accept', 'range', 'if-range', 'if-none-match'];
const SOLO_DE_LA_CONEXION = ['connection', 'keep-alive', 'transfer-encoding'];

/** Pasa /api a NestJS sin guardar nada en memoria: el navegador solo conoce una dirección. */
async function reenviar(peticion: Request): Promise<Response> {
  const { pathname, search } = new URL(peticion.url);
  const headers = new Headers();
  for (const nombre of DE_IDA) {
    const valor = peticion.headers.get(nombre);
    if (valor) headers.set(nombre, valor);
  }

  try {
    const respuesta = await fetch(
      `${process.env.API_URL ?? 'http://localhost:3101'}${pathname}${search}`,
      {
        method: peticion.method,
        headers,
        body: peticion.body,
        signal: peticion.signal,
        cache: 'no-store',
        duplex: 'half',
      } as RequestInit,
    );
    const deVuelta = new Headers(respuesta.headers);
    for (const nombre of SOLO_DE_LA_CONEXION) deVuelta.delete(nombre);
    return new Response(respuesta.body, { status: respuesta.status, headers: deVuelta });
  } catch {
    return Response.json({ message: 'El servidor no responde' }, { status: 503 });
  }
}

export { reenviar as DELETE, reenviar as GET, reenviar as POST, reenviar as PUT };
