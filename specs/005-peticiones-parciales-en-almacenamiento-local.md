# 005 · Peticiones parciales en el almacenamiento local

**Prioridad:** baja · **Estado:** pendiente

## Problema

En desarrollo con `MEDIA_STORAGE=local`, la ruta `src/app/api/local-media/[...storageKey]/route.ts` devuelve el archivo
entero. Sin soporte de cabeceras `Range`, los vídeos no permiten saltar a un minuto concreto y Safari puede negarse a
reproducirlos. Con S3 o R2 no pasa.

## Propuesta

- Responder a `Range: bytes=inicio-fin` con `206 Partial Content`, `Content-Range` y `Accept-Ranges: bytes`.
- Leer solo el tramo pedido, añadiendo a `LocalDiskMediaStorage` un método para leer un rango de bytes.

## Cuándo está terminada

- En local se puede avanzar un vídeo a cualquier punto en Chrome y en Safari.
- Test unitario de la lectura por rangos.
