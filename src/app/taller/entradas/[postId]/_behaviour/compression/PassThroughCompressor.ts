import type { MediaCompressor } from "./MediaCompressor";

export class PassThroughCompressor implements MediaCompressor {
  async compress(file: Blob): Promise<Blob> {
    return file;
  }
}
