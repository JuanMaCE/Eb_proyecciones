// Respalda y restaura la base de datos junto con la carpeta de fondos.
//   pnpm respaldar [carpeta de destino]
//   pnpm restaurar <carpeta del respaldo>
import { spawn } from 'node:child_process';
import { constants, createReadStream, createWriteStream, existsSync } from 'node:fs';
import { cp, mkdir, rename, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { pipeline } from 'node:stream/promises';

const RAIZ = resolve(import.meta.dirname, '..');
// pnpm ejecuta desde la raíz; INIT_CWD es donde se escribió el comando.
const DESDE = process.env.INIT_CWD ?? process.cwd();
const CARPETAS = ['videos', 'imagenes', 'miniaturas'];
const BASE = 'base.dump';

if (existsSync(join(RAIZ, '.env'))) process.loadEnvFile(join(RAIZ, '.env'));
const ARCHIVOS = resolve(RAIZ, process.env.CARPETA_DE_ARCHIVOS ?? 'files');

/** Ejecuta un programa y, si se indica, conecta un archivo a su entrada o salida. */
async function ejecutar(programa, argumentos, { desde, hacia, ...opciones } = {}) {
  const proceso = spawn(programa, argumentos, {
    cwd: RAIZ,
    stdio: [desde ? 'pipe' : 'ignore', hacia ? 'pipe' : 'inherit', 'inherit'],
    ...opciones,
  });
  const fin = new Promise((resolver, rechazar) => {
    proceso.on('error', rechazar);
    proceso.on('close', (codigo) =>
      codigo === 0 ? resolver() : rechazar(new Error(`Falló: ${programa} ${argumentos[0]}`)),
    );
  });
  await Promise.all([
    fin,
    desde && pipeline(createReadStream(desde), proceso.stdin),
    hacia && pipeline(proceso.stdout, createWriteStream(hacia)),
  ]);
}

const compose = (...argumentos) => ejecutar('docker', ['compose', ...argumentos]);
/** El usuario y la base se leen dentro del contenedor: son los que de verdad usa. */
const enLaBase = (orden, flujos) =>
  ejecutar('docker', ['compose', 'exec', '-T', 'db', 'sh', '-c', orden], flujos);

/** En el mismo disco btrfs o APFS la copia no ocupa espacio adicional. */
const copiar = (origen, destino) =>
  cp(origen, destino, { recursive: true, mode: constants.COPYFILE_FICLONE });

async function respaldar(destino) {
  const d = new Date();
  const dos = (n) => String(n).padStart(2, '0');
  const nombre =
    [d.getFullYear(), dos(d.getMonth() + 1), dos(d.getDate())].join('-') +
    `_${dos(d.getHours())}-${dos(d.getMinutes())}-${dos(d.getSeconds())}`;
  const final = join(destino, nombre);
  // Solo recibe su nombre definitivo si todo salió bien.
  const parcial = `${final}.incompleto`;
  await mkdir(parcial, { recursive: true });

  await compose('up', '-d', '--wait', 'db');
  await enLaBase('pg_dump -U "$POSTGRES_USER" -Fc "$POSTGRES_DB"', { hacia: join(parcial, BASE) });
  for (const carpeta of CARPETAS) {
    const origen = join(ARCHIVOS, carpeta);
    if (existsSync(origen)) await copiar(origen, join(parcial, 'files', carpeta));
  }
  await rename(parcial, final);
  return final;
}

async function restaurar(origen) {
  const volcado = join(origen, BASE);
  if (!existsSync(volcado)) throw new Error(`No hay un respaldo en ${origen}`);

  console.log(`Se reemplazarán TODAS las canciones, listas y fondos por los de:\n  ${origen}`);
  console.log(`  (guardado el ${(await stat(volcado)).mtime.toLocaleString('es')})`);
  const consola = createInterface({ input: process.stdin, output: process.stdout });
  const respuesta = await consola.question('Escribe "restaurar" para continuar: ');
  consola.close();
  if (respuesta.trim() !== 'restaurar') throw new Error('Cancelado: no se cambió nada');

  const anterior = await respaldar(join(RAIZ, 'respaldos'));
  console.log(`Lo que tienes ahora quedó guardado en:\n  ${anterior}`);

  // Se carga en una base aparte: si el respaldo está dañado, la actual no se toca.
  await enLaBase(
    'dropdb -U "$POSTGRES_USER" --if-exists restauracion && createdb -U "$POSTGRES_USER" restauracion',
  );
  await enLaBase(
    'pg_restore -U "$POSTGRES_USER" -d restauracion --single-transaction --exit-on-error',
    { desde: volcado },
  );
  if (existsSync(join(origen, 'files'))) await copiar(join(origen, 'files'), ARCHIVOS);

  await compose('stop', 'api');
  await enLaBase(
    'dropdb -U "$POSTGRES_USER" --force "$POSTGRES_DB" && ' +
      'psql -q -U "$POSTGRES_USER" -d postgres -c "ALTER DATABASE restauracion RENAME TO \\"$POSTGRES_DB\\""',
  );
  // Un respaldo antiguo puede no tener las tablas más nuevas.
  await ejecutar('pnpm', ['db:migrate'], { shell: process.platform === 'win32' });
  await compose('up', '-d');
}

const [accion, ruta] = process.argv.slice(2);
try {
  if (accion === 'respaldar') {
    const final = await respaldar(ruta ? resolve(DESDE, ruta) : join(RAIZ, 'respaldos'));
    console.log(`\nRespaldo listo:\n  ${final}`);
    if (!ruta) {
      console.log('Está en este mismo disco. Cópialo a una USB o a la nube por si el disco falla.');
    }
  } else if (accion === 'restaurar' && ruta) {
    await restaurar(resolve(DESDE, ruta));
    console.log('\nRestauración lista. Recarga el operador y el proyector.');
  } else {
    throw new Error('Uso: pnpm respaldar [destino]  |  pnpm restaurar <carpeta del respaldo>');
  }
} catch (error) {
  console.error(`\n${error.message}`);
  process.exitCode = 1;
}
