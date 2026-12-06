# 002 · Límite de intentos de acceso

**Prioridad:** alta · **Estado:** pendiente

## Problema

La contraseña de lectores y el acceso de la autora no limitan los intentos fallidos. Al ser una contraseña compartida,
un ataque de fuerza bruta solo encuentra el coste de scrypt.

## Propuesta

- Puerto `SignInAttemptLimiter` en `src/modules/access/application`, con dos operaciones: comprobar si una clave puede
  intentarlo y registrar un fallo. Un acierto borra los fallos de esa clave.
- Política: 5 fallos en 15 minutos bloquean esa clave durante 15 minutos. La clave combina la IP con el tipo de acceso
  (lector o autora).
- Adaptadores en memoria (para desarrollo y tests unitarios) y en Postgres (tabla `sign_in_attempts`, con su migración),
  registrados en `src/composition/Persistence.ts`.
- `UnlockReaderAccess` y `SignInAuthor` consultan el limitador antes de comparar la contraseña.
- La IP se obtiene en las server actions con `headers()` (`x-forwarded-for`, primer valor) y se pasa al caso de uso.
- Nuevo error de dominio `TooManySignInAttemptsError` con su mensaje en `src/app/_server/failureMessages.ts`.

## Cuándo está terminada

- Tras 5 contraseñas incorrectas, el sexto intento se rechaza aunque la contraseña sea correcta, y se acepta de nuevo
  pasado el bloqueo.
- Tests de contrato del limitador en memoria y en Postgres; tests de los dos casos de uso con un reloj fijo.
