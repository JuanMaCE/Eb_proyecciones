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
su nombre, tipo y ubicación. No se suben al repositorio: para respaldar o cambiar de computadora hay
que copiar `files/` **y** la base de datos.

Copiar un video a mano en la carpeta no lo agrega; hazlo desde **Fondos** en el operador.

## Canciones

| Ruta | Acción |
| --- | --- |
| `GET /api/canciones` | Todas, con su letra, por orden alfabético |
| `GET /api/canciones/:id` | Una canción |
| `POST /api/canciones` | Crear |
| `PUT /api/canciones/:id` | Editar completa: un dato opcional que no se envíe se borra |
| `PUT /api/canciones/:id/diapositiva` | Corregir una diapositiva y sus repeticiones |
| `PUT /api/canciones/:id/fondo` | Cambiar o quitar (`null`) su fondo |

## Listas

`GET /api/listas` devuelve todas. `PUT /api/listas/:fecha` deja la de ese día como se envíe y la crea si
no existe. La base no permite borrar una canción que esté en alguna lista.

## Desarrollo

```sh
pnpm install
pnpm db:up   # solo PostgreSQL
pnpm dev     # web en :3100 y API en :3101
```

Usa Docker completo o `pnpm dev`, no ambos: comparten puertos.

## Arquitectura de la API

Cada contexto (`cancionero`, `fondos`, `eventos`, `proyeccion`) vive en `src/contextos/` con esta forma:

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
