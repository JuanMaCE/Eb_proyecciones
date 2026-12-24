import Link from 'next/link';
import type { CancionGuardada } from '@/maqueta/datos';
import { EditorDeCancion } from '@/maqueta/editor-de-cancion';

async function obtener(id: string): Promise<CancionGuardada | null> {
  try {
    const respuesta = await fetch(
      `${process.env.API_URL ?? 'http://localhost:3101'}/api/canciones/${encodeURIComponent(id)}`,
      { cache: 'no-store', signal: AbortSignal.timeout(4000) },
    );
    return respuesta.ok ? ((await respuesta.json()) as CancionGuardada) : null;
  } catch {
    return null;
  }
}

export default async function EditarCancion({
  searchParams,
}: {
  searchParams: Promise<{ cancion?: string | string[] }>;
}) {
  const { cancion: id } = await searchParams;
  const c = typeof id === 'string' && id ? await obtener(id) : null;

  if (!c) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-start justify-center gap-4 p-8">
        <h1 className="text-2xl font-bold">No se pudo abrir la canción</h1>
        <p>Puede que ya no exista o que no haya conexión con el servidor.</p>
        <Link href="/operador" className="font-semibold underline">
          Volver al operador
        </Link>
      </main>
    );
  }

  return (
    <EditorDeCancion
      key={c.id}
      id={c.id}
      inicial={{
        titulo: c.titulo,
        autor: c.autor,
        invitados: c.coautores.join(', '),
        tonos: c.tonos,
        tonoMujer: c.tonoMujer ?? '',
        tonoHombre: c.tonoHombre ?? '',
        tempo: c.tempo === null ? '' : String(c.tempo),
        youtube: c.youtube ?? '',
        fondo: c.fondo ?? '',
        letra: c.letraTexto,
      }}
    />
  );
}
