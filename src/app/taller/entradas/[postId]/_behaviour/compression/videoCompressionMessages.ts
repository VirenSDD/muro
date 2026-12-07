export interface VideoCompressionRequest {
  file: Blob;
}

export type VideoCompressionReply =
  | { outcome: "progress"; fraction: number }
  | { outcome: "compressed"; contentType: string; bytes: ArrayBuffer }
  | { outcome: "kept-original" };

export const videoTarget = {
  longestSideAllowed: 1920,
  videoBitsPerSecond: 4_000_000,
  audioBitsPerSecond: 128_000,
  audioCodec: "aac",
  contentType: "video/mp4",
} as const;
