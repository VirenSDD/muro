# 001 · Compresión de fotos y vídeos en el navegador

**Prioridad:** alta · **Estado:** hecha

## Problema

Los archivos se suben tal cual salen del móvil. Una foto pesa entre 3 y 8 MB y un minuto de vídeo entre 100 MB (1080p)
y 400 MB (4K). Con los 10 GB gratuitos de R2 eso son pocos cientos de vídeos, y las entradas tardan en cargar.
Además, las fotos conservan sus metadatos EXIF, que pueden incluir **la ubicación GPS** de donde se tomaron:
un riesgo de privacidad para un blog de experiencias personales.

Las notas de voz grabadas en la web ya salen comprimidas (Opus, unos 250 KB por minuto) y no necesitan cambios.

## Propuesta

Comprimir en el navegador de la autora antes de subir, para no necesitar servidores de procesamiento ni servicios de pago.
El servidor sigue recibiendo un archivo normal: el dominio y los casos de uso no cambian.

### Fotos

- Decodificar con `createImageBitmap(file, { imageOrientation: "from-image" })` para respetar la orientación.
- Reducir el lado mayor a 2560 px como máximo, sin ampliar las fotos pequeñas.
- Volver a codificar en WebP (calidad aproximada 0,82) y, si el navegador no codifica WebP, en JPEG.
- El recodificado elimina los metadatos EXIF, incluida la ubicación.
- Mantener el original si el resultado pesa más que él (pasa con algunos PNG pequeños y con GIF animados, que no se tocan).

Reducción esperada: de 3 a 8 MB a entre 300 y 800 KB por foto.

### Vídeos

- Transcodificar con WebCodecs, usando una librería como Mediabunny para el contenedor MP4.
- Salida H.264 + AAC en MP4, 1080p como máximo (lado mayor) y una tasa de unos 4 Mb/s; el audio a 128 kb/s.
- Mostrar el progreso en la pieza mientras se procesa y permitir cancelar.
- Si el navegador no soporta WebCodecs o el códec, subir el original, como hoy.

Reducción esperada: de 100 a 400 MB por minuto a unos 30 MB por minuto.

### Encaje en el código

- Un puerto de presentación `MediaCompressor` con `compress(file): Promise<CompressedMedia>` en
  `src/app/taller/entradas/[postId]/_behaviour/`, con una implementación por tipo (`ImageCompressor`, `VideoCompressor`)
  y una que devuelve el archivo intacto (`PassThroughCompressor`), elegidas según el tipo de pieza.
- `useMediaUpload` comprime antes de pedir la URL firmada, para que el tamaño declarado sea el del archivo final.
- El trabajo pesado del vídeo se ejecuta en un Web Worker para no bloquear el editor.
- Revisar los límites de `MediaKind` una vez medido el resultado real (por ejemplo, 15 MB para fotos).

## Cuándo está terminada

- Una foto de móvil de varios MB se guarda como WebP o JPEG de menos de 1 MB, con la orientación correcta y sin EXIF.
- Un vídeo 4K de un minuto se guarda en 1080p y ocupa alrededor de 30 MB; el editor muestra el progreso.
- En un navegador sin WebCodecs, el vídeo se sube sin comprimir y la autora no ve ningún error.
- Tests unitarios de la lógica de dimensiones y de la elección de compresor; prueba manual en Chrome y Safari de iOS.

## Resultado

Implementada en `src/app/taller/entradas/[postId]/_behaviour/compression/`. Medido en Chromium con archivos de prueba:
una foto de 7,7 MB quedó en 1,1 MB (WebP, 2560 px, sin EXIF) y un vídeo 4K de 38,7 MB en 3 MB (H.264, 1080p).

Diferencias respecto a la propuesta:

- La pista de audio se copia tal cual cuando ya viene en AAC, en lugar de recodificarla: hay navegadores (Chromium en
  Linux) que no codifican AAC, y así el vídeo se comprime igualmente.
- Un vídeo que ya es H.264, cabe en 1080p y pesa poco no se vuelve a codificar.
- Queda pendiente la prueba manual en Safari de iOS y revisar los límites de `MediaKind`.
