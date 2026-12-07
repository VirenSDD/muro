import { CompressionCancelledError, type CompressionTask, type MediaCompressor } from "./MediaCompressor";
import type { VideoCompressionReply, VideoCompressionRequest } from "./videoCompressionMessages";

export class VideoCompressor implements MediaCompressor {
  compress(file: Blob, task: CompressionTask): Promise<Blob> {
    if (!this.browserCanTranscode()) {
      return Promise.resolve(file);
    }
    return new Promise((resolve, reject) => {
      const worker = new Worker(new URL("./videoCompression.worker.ts", import.meta.url), { type: "module" });
      const settle = (conclude: () => void) => {
        worker.terminate();
        task.signal.removeEventListener("abort", cancel);
        conclude();
      };
      const cancel = () => settle(() => reject(new CompressionCancelledError()));
      const repliesByOutcome: {
        [Outcome in VideoCompressionReply["outcome"]]: (
          reply: Extract<VideoCompressionReply, { outcome: Outcome }>,
        ) => void;
      } = {
        progress: (reply) => task.reportProgress(reply.fraction),
        compressed: (reply) => settle(() => resolve(new Blob([reply.bytes], { type: reply.contentType }))),
        "kept-original": () => settle(() => resolve(file)),
      };

      task.signal.addEventListener("abort", cancel);
      worker.onmessage = (event: MessageEvent<VideoCompressionReply>) =>
        (repliesByOutcome[event.data.outcome] as (reply: VideoCompressionReply) => void)(event.data);
      worker.onerror = () => settle(() => resolve(file));
      worker.postMessage({ file } satisfies VideoCompressionRequest);
    });
  }

  private browserCanTranscode(): boolean {
    return typeof Worker !== "undefined" && typeof VideoEncoder !== "undefined" && typeof VideoDecoder !== "undefined";
  }
}
