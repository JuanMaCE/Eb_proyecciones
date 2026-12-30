# EB Proyecciones

Proyección de letras con fondos animados, para usar en la red local.

- **`apps/web`**: Next.js (`/operador`, `/proyector`)
- **`apps/api`**: NestJS, arquitectura hexagonal y DDD táctico
- **PostgreSQL** con Drizzle ORM

## Uso con Docker

```sh
cp .env.example .env
docker compose up -d --build
pnpm install
pnpm db:migrate   # crea o actualiza las tablas; repítelo al traer cambios
```

En la PC principal abre <http://localhost:3100> (la detección de monitores exige `localhost` o HTTPS).

## Fondos

Los archivos se guardan en `files/` (`videos/`, `imagenes/` y `miniaturas/`) y la tabla `fondos` guarda
su nombre, tipo y ubicación. No se suben al repositorio.

Copiar un video a mano en la carpeta no lo agrega; hazlo desde **Fondos** en el operador.

## Canciones

| Ruta | Acción |
| --- | --- |
| `GET /api/canciones` | Todas, con su letra, por orden alfabético |
| `GET /api/canciones/:id` | Una canción |
| `POST /api/canciones` | Crear |
| `PUT /api/canciones/:id` | Editar completa: un dato opcional que no se envíe se borra |
| `DELETE /api/canciones/:id` | Eliminar; también sale de las listas |
| `POST /api/canciones/exportar` | Archivo JSON con las canciones elegidas |
| `POST /api/canciones/importar` | Agregar las de ese archivo; las que ya existen no se cambian |
| `PUT /api/canciones/:id/diapositiva` | Corregir una diapositiva y sus repeticiones |
| `PUT /api/canciones/:id/fondo` | Cambiar o quitar (`null`) su fondo |

## Listas

`GET /api/listas` devuelve todas. `PUT /api/listas/:fecha` deja la de ese día como se envíe y la crea si
no existe.

Con el enlace de una hoja de Google en `HOJA_DE_LISTAS` (`.env`), las listas se arman solas mientras el operador está
abierto: `POST /api/listas/hoja` lee todas las pestañas que tengan las columnas FECHA y LISTADO DE CANTOS. Avisa las
canciones que no encuentra y no toca fechas pasadas ni listas cambiadas a mano. La hoja debe estar compartida como
"cualquier persona con el enlace".

## Biblia

| Versión | De dónde sale |
| --- | --- |
| RV1909, VBL | Completas en `apps/api/biblias/`. Funcionan sin internet |
| NTV, LBLA, MSG | [API.Bible](https://api.bible), capítulo por capítulo. En la pantalla llevan "(API)" |

Las de API.Bible necesitan una clave gratuita en `.env`, como `API_BIBLE_KEY`; sin ella no aparecen. Cada capítulo
consultado queda guardado y se puede abrir sin internet. A los 15 días se intenta renovar y a los 30 se borra, como
exigen sus condiciones. También exigen avisar cada consulta: se envía un identificador anónimo, sin datos de la iglesia.

Elegir un versículo lo proyecta; abrir otro libro o capítulo no cambia la pantalla. Al cambiar de versión, el versículo
proyectado también cambia. La cita sale en negrita sobre el texto y los derechos de autor, en pequeño abajo a la izquierda.

El repositorio es público: no agregues textos con derechos de autor, como la RVR1960 o la TLA.

`GET /api/biblia/versiones` devuelve las disponibles y `GET /api/biblia/ntv/JOH/3`, un capítulo.

## Pantalla

La API guarda en memoria lo que ve el público y lo envía al instante a cada `/proyector` abierto, en esta
o en otra computadora de la red.

| Ruta | Acción |
| --- | --- |
| `GET /api/pantalla` | Lo que está en pantalla y cuántos proyectores hay conectados |
| `PUT /api/pantalla` | Cambiarlo |
| `GET /api/pantalla/cambios` | Conexión permanente (SSE) por la que cada proyector recibe los cambios |

Si la API se reinicia, el operador abierto le vuelve a enviar lo que tenía. Si deja de responder, el
proyector abierto en el mismo navegador que el operador sigue funcionando.

## Respaldo

```sh
pnpm respaldar                       # en respaldos/, dentro del proyecto
pnpm respaldar /ruta/de/la/usb       # mejor: en otro disco
pnpm restaurar respaldos/2026-12-24_10-30-00
```

Incluye canciones, listas y fondos. Restaurar reemplaza todo lo actual: pide confirmación y antes guarda
un respaldo de lo que hay. También sirve para pasar todo a otra computadora con el proyecto instalado.

## Desarrollo

```sh
pnpm install
pnpm db:up   # solo PostgreSQL
pnpm dev     # web en :3100 y API en :3101
```

Usa Docker completo o `pnpm dev`, no ambos: comparten puertos.

## Arquitectura de la API

Cada contexto (`cancionero`, `fondos`, `eventos`, `biblia`, `proyeccion`) vive en `src/contextos/` con esta forma:

```
dominio/          modelo, eventos y puertos (interfaces de repositorios)
aplicacion/       casos de uso
infraestructura/  adaptadores: http, persistencia, websocket, memoria
*.module.ts       enlaza cada puerto con su adaptador
```

Reglas:

1. Las dependencias apuntan hacia adentro: `infraestructura → aplicacion → dominio`.
2. `dominio` y `aplicacion` no importan NestJS ni Drizzle.
3. Un contexto no importa el interior de otro: se referencian por id y se comunican con eventos de dominio.
   Única excepción: un `*.esquema.ts` puede importar la tabla de otro para declarar una llave foránea.
4. Hay un repositorio por agregado, no por tabla.
5. Las tablas se definen en `infraestructura/persistencia/*.esquema.ts` de cada contexto. Tras cambiarlas: `pnpm db:generate` y `pnpm db:migrate`.

## Licencia

Gratis para cualquier iglesia, que puede adaptarlo y compartirlo si conserva el logo de En Bendición y los créditos.
Venderlo o darle otro uso requiere permiso. Las condiciones completas están en [LICENSE.md](LICENSE.md).
