import { cancion as real, canciones } from '@/maqueta/datos';
import { EditorDeCancion } from '@/maqueta/editor-de-cancion';

export default async function EditarCancion({
  searchParams,
}: {
  searchParams: Promise<{ cancion?: string }>;
}) {
  const indice = Number((await searchParams).cancion ?? 0);
  const c = canciones[indice] ?? canciones[0];
  const esReal = c === canciones[0];
  if (!c) return null;

  let seccion = '';
  const letra = c.diapositivas
    .map((d) => {
      const marca = d.seccion === seccion ? '' : `[${d.seccion}]\n`;
      seccion = d.seccion;
      return marca + d.lineas.join('\n');
    })
    .join('\n\n');

  return (
    <EditorDeCancion
      key={indice}
      inicial={{
        titulo: c.titulo,
        autor: esReal ? real.autor : c.autor,
        invitados: esReal ? real.coautores.join(', ') : '',
        tono: c.tono,
        tempo: String(c.tempo),
        youtube: esReal ? real.youtube : '',
        fondo: c.fondo ?? '',
        letra,
      }}
    />
  );
}
