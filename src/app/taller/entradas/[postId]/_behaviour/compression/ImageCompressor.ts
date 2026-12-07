import { FrameSize } from "./FrameSize";
import type { MediaCompressor } from "./MediaCompressor";

interface ImageEncoding {
  contentType: string;
  background: string | null;
}

const longestSideAllowed = 2560;
const quality = 0.82;
const encodingsByPreference: ImageEncoding[] = [
  { contentType: "image/webp", background: null },
  { contentType: "image/jpeg", background: "#ffffff" },
];

export class ImageEncodingUnavailableError extends Error {
  constructor() {
    super("This browser cannot encode images");
    this.name = "ImageEncodingUnavailableError";
  }
}

export class ImageCompressor implements MediaCompressor {
  async compress(file: Blob): Promise<Blob> {
    const picture = await createImageBitmap(file, { imageOrientation: "from-image" });
    try {
      const size = FrameSize.of(picture.width, picture.height).fittingWithin(longestSideAllowed);
      for (const encoding of encodingsByPreference) {
        const encoded = await this.encode(picture, size, encoding);
        if (encoded?.type === encoding.contentType) {
          return encoded;
        }
      }
      throw new ImageEncodingUnavailableError();
    } finally {
      picture.close();
    }
  }

  private encode(picture: ImageBitmap, size: FrameSize, encoding: ImageEncoding): Promise<Blob | null> {
    const canvas = document.createElement("canvas");
    canvas.width = size.width;
    canvas.height = size.height;
    const drawing = canvas.getContext("2d");
    if (!drawing) {
      return Promise.resolve(null);
    }
    if (encoding.background) {
      drawing.fillStyle = encoding.background;
      drawing.fillRect(0, 0, size.width, size.height);
    }
    drawing.drawImage(picture, 0, 0, size.width, size.height);
    return new Promise((resolve) => canvas.toBlob(resolve, encoding.contentType, quality));
  }
}
