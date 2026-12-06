# 003 · Limpieza de archivos huérfanos

**Prioridad:** media · **Estado:** pendiente

## Problema

Quedan archivos que ocupan espacio sin usarse:

- Fichas `pending` de subidas que nunca terminaron (por ejemplo, si se corta la conexión).
- Archivos `ready` que ya ninguna pieza referencia porque se cambió la foto, se quitó la pieza o se borró la entrada.

## Propuesta

- Caso de uso `CleanUpOrphanMedia` en `src/modules/media/application`, que borra:
  - Las fichas `pending` con más de 24 horas.
  - Las fichas `ready` con más de 24 horas que no aparecen en ninguna pieza.
- Puerto en el contexto `media` para preguntar qué archivos están en uso, implementado en `src/composition` con un puente
  hacia `publishing`, igual que `MediaCatalogBridge`.
- Añadir `remove(storageKey)` a `MediaStorage` e implementarlo en `S3CompatibleMediaStorage` y `LocalDiskMediaStorage`,
  con su caso en el contrato de almacenamiento.
- Añadir `delete` y una búsqueda por antigüedad a `MediaAssetRepository`, con sus casos en el contrato.
- Script `npm run media:clean-orphans` siguiendo el patrón de `scripts/migrate.mts`. Más adelante se puede programar
  con un cron de Vercel o de GitHub Actions.

## Cuándo está terminada

- Una subida abandonada y una foto reemplazada desaparecen de Postgres y del bucket tras ejecutar el script.
- Ningún archivo usado por una pieza, publicada o en borrador, se borra.
- Tests unitarios del caso de uso y de contrato para los métodos nuevos.
