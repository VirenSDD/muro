# Specs

Trabajo pendiente, un documento por tarea. Cada spec explica el problema, la propuesta y cuándo se considera terminada.
Al empezar una, cambia su estado; al terminarla, enlaza el pull request.

| Spec | Prioridad | Estado |
| --- | --- | --- |
| [001 · Compresión de fotos y vídeos en el navegador](001-compresion-de-medios.md) | Alta | Pendiente |
| [002 · Límite de intentos de acceso](002-limite-de-intentos-de-acceso.md) | Alta | Pendiente |
| [003 · Limpieza de archivos huérfanos](003-limpieza-de-archivos-huerfanos.md) | Media | Pendiente |
| [004 · Reordenar piezas arrastrando](004-reordenar-piezas-arrastrando.md) | Media | Pendiente |
| [005 · Peticiones parciales en el almacenamiento local](005-peticiones-parciales-en-almacenamiento-local.md) | Baja | Pendiente |
| [007 · Cambiar las credenciales de la autora](007-cambiar-credenciales-de-la-autora.md) | Media | Pendiente |
| [006 · Invitaciones individuales para lectores](006-invitaciones-individuales.md) | Baja | Idea |

## Reglas para cualquier spec

- Sin comentarios en el código; nombres autodescriptivos y orientación a objetos.
- La lógica nueva va en el dominio o en casos de uso; la infraestructura, detrás de un puerto registrado en `src/composition`.
- Un repositorio o almacenamiento nuevo debe pasar los tests de contrato de `src/test/contracts`.
- Terminado significa `npm run check` y `npm run test:integration` en verde y la CI del pull request pasando.
