export interface CompressionTask {
  signal: AbortSignal;
  reportProgress: (fraction: number) => void;
}

export interface MediaCompressor {
  compress(file: Blob, task: CompressionTask): Promise<Blob>;
}

export class CompressionCancelledError extends Error {
  constructor() {
    super("The compression was cancelled");
    this.name = "CompressionCancelledError";
  }
}
