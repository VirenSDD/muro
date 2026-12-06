# 004 · Reordenar piezas arrastrando

**Prioridad:** media · **Estado:** pendiente

## Problema

En el editor las piezas se mueven de una en una con flechas. Con entradas largas resulta lento, y arrastrar encaja mejor
con la idea de construir con piezas.

## Propuesta

- Arrastrar y soltar en la rejilla del editor, con ratón, dedo y teclado (espacio para coger, flechas para mover,
  espacio para soltar), por accesibilidad.
- Mostrar dónde encajará la pieza mientras se arrastra.
- Al soltar se llama a la acción `movePiece` existente con la posición final: el dominio no cambia.
- Mantener las flechas como alternativa.
- Valorar arrastrar desde la caja de piezas directamente a una posición concreta, ampliando `AddPiece` con una posición
  opcional.

## Cuándo está terminada

- Se puede reordenar con ratón, con el dedo en el móvil y solo con teclado.
- El orden persiste al recargar la página.
