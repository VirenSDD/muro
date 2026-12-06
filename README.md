# Muro de piezas

Un blog personal y privado donde cada entrada se construye encajando piezas: texto, fotos, vídeos y notas de voz.
Una sola autora escribe; los lectores entran con una contraseña compartida.

## Entorno de desarrollo

### Opción recomendada: devcontainer

Abre el repositorio en VS Code (o cualquier editor compatible con Dev Containers) y elige *Reopen in Container*.
Se levantan Node 22, Postgres y un almacenamiento compatible con S3 (SeaweedFS), se instalan las dependencias,
se aplican las migraciones y se configura el bucket. Después:

```bash
npm run dev
```

Abre `http://localhost:3000/taller/primeros-pasos` y usa el código `devcontainer-local-setup`.

### Opción rápida: todo en memoria

No necesitas Docker ni cuentas externas: los datos viven en memoria y los archivos en `.local-media/`.

```bash
cp .env.example .env.local
npm install
npm run dev
```

Pon un valor largo en `SETUP_TOKEN` dentro de `.env.local` y abre `http://localhost:3000/taller/primeros-pasos`.

### Opción intermedia: servicios en Docker y Node en tu máquina

```bash
npm run services:up
```

Levanta Postgres en el puerto 5432 y el almacenamiento S3 en el 8333, con los buckets `muro-media` y `muro-media-test`.
Copia en `.env.local` los valores de `.devcontainer/docker-compose.devcontainer.yml`, cambiando `postgres` por `localhost`
en `DATABASE_URL`, y ejecuta `npm run db:migrate` y `npm run storage:allow-browser-uploads -- http://localhost:3000`.

## Tests

| Comando | Qué ejecuta |
| --- | --- |
| `npm test` | Tests unitarios: dominio, casos de uso y adaptadores en memoria |
| `npm run test:integration` | Adaptadores reales contra Postgres y S3 (necesita `npm run services:up`) |
| `npm run check` | Typecheck, linter, reglas de arquitectura y tests unitarios |

Los repositorios y el almacenamiento se prueban con **tests de contrato** (`src/test/contracts`): la misma batería
se ejecuta contra el adaptador en memoria y contra el real. Un adaptador nuevo solo tiene que pasar el mismo contrato.
La CI de GitHub ejecuta ambos niveles en cada pull request.

## Arquitectura

DDD con arquitectura hexagonal. Cada contexto vive en `src/modules/<contexto>` con tres capas:

| Capa | Contiene | Puede depender de |
| --- | --- | --- |
| `domain` | Entidades, objetos de valor, errores y puertos de repositorio | Nada externo |
| `application` | Casos de uso, vistas (DTO) y puertos de servicios | `domain` |
| `infrastructure` | Adaptadores: Postgres, memoria, S3, disco, scrypt, HMAC | `domain`, `application` |

Contextos:

- **publishing**: el agregado `Post` y la jerarquía de piezas. `Piece` es abstracta; `TextPiece` hereda de ella y
  `ImagePiece`, `VideoPiece` y `AudioPiece` heredan de `MediaPiece`. Las vistas se construyen con un `PieceVisitor`.
- **media**: archivos subidos (`MediaAsset`) y el puerto `MediaStorage` con URLs firmadas.
  Los archivos nunca pasan por Postgres ni por el servidor: el navegador los sube directamente al almacenamiento
  con una URL firmada, y en la base de datos solo queda su ficha (tipo, tamaño, clave y estado).
- **access**: autora, contraseña compartida de lectores y sesiones firmadas.

`src/composition` es la raíz de composición: lee la configuración y decide qué adaptador usar.
Cambiar de proveedor es escribir un adaptador nuevo y registrarlo ahí.

`src/ui` solo contiene presentación (componentes y CSS Modules con los tokens de `src/ui/tokens.css`).
El comportamiento (estado, server actions, subidas, grabación de voz) vive en `src/app`.

## Configuración

| Variable | Valores | Uso |
| --- | --- | --- |
| `DATA_STORE` | `memory` · `postgres` | Dónde se guardan los datos |
| `MEDIA_STORAGE_ALLOWANCE_GB` | número (por defecto `10`) | Tope de espacio para fotos, vídeos y audios; al alcanzarlo no se aceptan más subidas |
| `DATABASE_URL` | URL de Postgres | Necesaria con `postgres`. Cualquier Postgres; en Neon usa la URL *pooled* |
| `MEDIA_STORAGE` | `local` · `s3` | Dónde se guardan los archivos |
| `S3_*` | Endpoint, bucket y claves | Cualquier servicio compatible con S3 (Cloudflare R2, MinIO, AWS) |
| `SESSION_SECRET` | 32+ caracteres | Firma de sesiones y enlaces; obligatoria en producción |
| `SETUP_TOKEN` | 12+ caracteres | Permite la configuración inicial |

## Trabajo pendiente

Las tareas pendientes están descritas en [`specs/`](specs/README.md).

## Producción (gratuita)

- **Base de datos**: Neon (plan gratuito). Aplica las migraciones con `npm run db:migrate`.
- **Archivos**: Cloudflare R2 (plan gratuito, sin coste de descarga). El bucket debe ser **privado**: los archivos
  se sirven siempre con URLs firmadas de corta duración. Permite las subidas desde tu dominio con
  `npm run storage:allow-browser-uploads -- https://tu-dominio`.
- **Aplicación**: Vercel (plan Hobby) o cualquier hosting de Node 22.
