import Link from 'next/link';
import { Creditos } from '@/maqueta/creditos';

export const dynamic = 'force-dynamic';

async function apiDisponible(): Promise<boolean> {
  try {
    const respuesta = await fetch(`${process.env.API_URL ?? 'http://localhost:3101'}/api/salud`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(4000),
    });
    return respuesta.ok;
  } catch {
    return false;
  }
}

export default async function Inicio() {
  const disponible = await apiDisponible();

  return (
    <main className="mx-auto flex min-h-dvh max-w-6xl flex-col items-start justify-center gap-8 p-8">
      <img src="/logo.png" alt="En Bendición, iglesia cristiana" className="w-full max-w-md" />
      <h1 className="text-3xl font-light">Proyección de letras</h1>
      <nav className="flex flex-wrap gap-3 text-lg font-semibold">
        <Link
          href="/operador"
          className="rounded-full bg-zafiro px-6 py-3 text-white hover:brightness-115"
        >
          Abrir operador
        </Link>
        <Link
          href="/proyector"
          className="rounded-full border border-tenue/60 px-6 py-3 hover:bg-panel"
        >
          Abrir proyector
        </Link>
      </nav>
      {!disponible && (
        <p role="status">
          No hay conexión con el servidor. Revisa que los contenedores estén encendidos.
        </p>
      )}
      <Creditos />
    </main>
  );
}
