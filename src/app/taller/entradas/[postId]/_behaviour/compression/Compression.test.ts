import { describe, expect, it } from "vitest";
import { FrameSize } from "./FrameSize";
import { CompressionCancelledError, type CompressionTask, type MediaCompressor } from "./MediaCompressor";
import { MediaCompressors } from "./MediaCompressors";
import { OriginalWhenNotSmallerCompressor } from "./OriginalWhenNotSmallerCompressor";
import { PassThroughCompressor } from "./PassThroughCompressor";
import { VideoWorthCompressing } from "./VideoWorthCompressing";

const task: CompressionTask = { signal: new AbortController().signal, reportProgress: () => undefined };
const fileOf = (sizeInBytes: number, type: string) => new Blob([new Uint8Array(sizeInBytes)], { type });
const compressorReturning = (result: Blob): MediaCompressor => ({ compress: async () => result });
const compressorFailingWith = (error: Error): MediaCompressor => ({
  compress: async () => {
    throw error;
  },
});

describe("FrameSize", () => {
  it("shrinks the longest side and keeps the proportions", () => {
    expect(FrameSize.of(4032, 3024).fittingWithin(2560)).toMatchObject({ width: 2560, height: 1920 });
    expect(FrameSize.of(3024, 4032).fittingWithin(2560)).toMatchObject({ width: 1920, height: 2560 });
  });

  it("never enlarges a small picture", () => {
    expect(FrameSize.of(800, 600).fittingWithin(2560)).toMatchObject({ width: 800, height: 600 });
  });

  it("gives video frames even sides", () => {
    expect(FrameSize.of(2160, 3840).fittingWithin(1920).withEvenSides()).toMatchObject({ width: 1080, height: 1920 });
    expect(FrameSize.of(853, 481).withEvenSides()).toMatchObject({ width: 852, height: 480 });
  });
});

describe("OriginalWhenNotSmallerCompressor", () => {
  const original = fileOf(1000, "image/png");

  it("keeps the compressed file when it is smaller", async () => {
    const smaller = fileOf(400, "image/webp");

    expect(await new OriginalWhenNotSmallerCompressor(compressorReturning(smaller)).compress(original, task)).toBe(
      smaller,
    );
  });

  it("keeps the original when compressing did not help", async () => {
    const larger = fileOf(1200, "image/webp");

    expect(await new OriginalWhenNotSmallerCompressor(compressorReturning(larger)).compress(original, task)).toBe(
      original,
    );
  });

  it("keeps the original when compressing fails", async () => {
    const failing = compressorFailingWith(new Error("cannot decode"));

    expect(await new OriginalWhenNotSmallerCompressor(failing).compress(original, task)).toBe(original);
  });

  it("lets a cancellation through", async () => {
    const cancelled = compressorFailingWith(new CompressionCancelledError());

    await expect(new OriginalWhenNotSmallerCompressor(cancelled).compress(original, task)).rejects.toThrow(
      CompressionCancelledError,
    );
  });
});

describe("MediaCompressors", () => {
  const forImages = new PassThroughCompressor();
  const forVideos = new PassThroughCompressor();
  const forEverythingElse = new PassThroughCompressor();
  const compressors = new MediaCompressors(forImages, forVideos, forEverythingElse);

  it("compresses photos and videos with their own compressor", () => {
    expect(compressors.compressorFor(fileOf(1, "image/jpeg"))).toBe(forImages);
    expect(compressors.compressorFor(fileOf(1, "video/quicktime"))).toBe(forVideos);
  });

  it("leaves animated images, audio and unknown files untouched", () => {
    expect(compressors.compressorFor(fileOf(1, "image/gif"))).toBe(forEverythingElse);
    expect(compressors.compressorFor(fileOf(1, "audio/webm;codecs=opus"))).toBe(forEverythingElse);
    expect(compressors.compressorFor(fileOf(1, ""))).toBe(forEverythingElse);
  });
});

describe("VideoWorthCompressing", () => {
  const oneMinuteAt = (megabytes: number) => ({ sizeInBytes: megabytes * 1_000_000, durationInSeconds: 60 });
  const fullHd = FrameSize.of(1920, 1080);

  it("skips a video that is already light, small and widely playable", () => {
    expect(new VideoWorthCompressing({ codec: "avc", frameSize: fullHd, ...oneMinuteAt(30) }).decide()).toBe(false);
  });

  it("compresses heavy videos", () => {
    expect(new VideoWorthCompressing({ codec: "avc", frameSize: fullHd, ...oneMinuteAt(120) }).decide()).toBe(true);
  });

  it("compresses videos larger than the target frame", () => {
    const ultraHd = FrameSize.of(3840, 2160);

    expect(new VideoWorthCompressing({ codec: "avc", frameSize: ultraHd, ...oneMinuteAt(30) }).decide()).toBe(true);
  });

  it("re-encodes light videos that some browsers cannot play", () => {
    expect(new VideoWorthCompressing({ codec: "hevc", frameSize: fullHd, ...oneMinuteAt(20) }).decide()).toBe(true);
  });
});
