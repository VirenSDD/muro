import { CompressionCancelledError, type CompressionTask, type MediaCompressor } from "./MediaCompressor";

export class OriginalWhenNotSmallerCompressor implements MediaCompressor {
  constructor(private readonly compressor: MediaCompressor) {}

  async compress(file: Blob, task: CompressionTask): Promise<Blob> {
    const compressed = await this.compressOrKeepOriginal(file, task);
    return compressed.size < file.size ? compressed : file;
  }

  private async compressOrKeepOriginal(file: Blob, task: CompressionTask): Promise<Blob> {
    try {
      return await this.compressor.compress(file, task);
    } catch (error) {
      if (error instanceof CompressionCancelledError) {
        throw error;
      }
      return file;
    }
  }
}
