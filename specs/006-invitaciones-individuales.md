# 006 · Invitaciones individuales para lectores

**Prioridad:** baja · **Estado:** idea

## Problema

En el MVP todos los lectores comparten una contraseña. Para dejar de dar acceso a una sola persona hay que cambiar
la contraseña a todo el mundo.

## Idea

- La autora crea invitaciones con nombre (por ejemplo, "Mamá"), cada una con un enlace de un solo uso que abre una sesión
  de lector duradera.
- Puede revocar una invitación sin afectar a las demás.
- Más adelante, con identidad por lector: reacciones o comentarios privados que solo ve la autora.
- Requiere un agregado `ReaderInvitation` en `access` y que `Session` identifique al lector concreto.

Pendiente de decidir si sustituye a la contraseña compartida o convive con ella.
