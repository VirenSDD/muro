# 007 · Cambiar las credenciales de la autora

**Prioridad:** media · **Estado:** pendiente

## Problema

El correo y la contraseña de la autora se fijan una sola vez en `/taller/primeros-pasos`. No hay forma de cambiarlos
desde la página: hoy la única salida es borrar la fila de `authors` en la base de datos y repetir la configuración
inicial, lo que además vuelve a fijar la contraseña de lectores.

## Propuesta

- Casos de uso `ChangeAuthorPassword` y `ChangeAuthorEmail` en `src/modules/access/application`. Los dos reciben la
  contraseña actual y la verifican con `PasswordHasher` antes de aplicar el cambio; si no coincide, lanzan el mismo
  error de credenciales que el acceso.
- El comportamiento vive en la entidad `Author`: cambiar la contraseña o el correo incrementa su versión de sesión, de
  modo que las sesiones abiertas en otros dispositivos dejan de valer.
- La server action emite una sesión nueva tras el cambio para que la autora siga dentro en el dispositivo actual.
- Panel «Tu cuenta» en `/taller`, junto a «Acceso de lectores», con dos formularios: correo nuevo y contraseña nueva,
  cada uno con el campo de contraseña actual.
- La contraseña nueva cumple la misma regla que `PlainPassword`; el correo, la de `EmailAddress`.
- Si la spec 002 está hecha, la comprobación de la contraseña actual pasa también por el limitador de intentos.

## Fuera de alcance

Recuperar la cuenta cuando se olvida la contraseña. Hacerlo por correo exige un servicio de envío de emails; mientras
tanto sigue valiendo el borrado manual de `authors` más `SETUP_TOKEN`, que debe quedar documentado en el `README.md`.

## Cuándo está terminada

- La autora cambia su contraseña desde el taller, sigue dentro, y la contraseña antigua deja de servir.
- La autora cambia su correo y entra con el nuevo.
- Con una contraseña actual incorrecta no cambia nada.
- Una sesión abierta en otro navegador queda cerrada tras cualquiera de los dos cambios.
- Tests de los dos casos de uso y de la invalidación de sesiones; el repositorio de autoras sigue pasando su contrato.
