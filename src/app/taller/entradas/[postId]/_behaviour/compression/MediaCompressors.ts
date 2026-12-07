import { ImageCompressor } from "./ImageCompressor";
import type { MediaCompressor } from "./MediaCompressor";
import { OriginalWhenNotSmallerCompressor } from "./OriginalWhenNotSmallerCompressor";
import { PassThroughCompressor } from "./PassThroughCompressor";
import { VideoCompressor } from "./VideoCompressor";

const animatedImageTypes = ["image/gif"];

export class MediaCompressors {
  constructor(
    private readonly forImages: MediaCompressor,
    private readonly forVideos: MediaCompressor,
    private readonly forEverythingElse: MediaCompressor,
  ) {}

  static inBrowser(): MediaCompressors {
    return new MediaCompressors(
      new OriginalWhenNotSmallerCompressor(new ImageCompressor()),
      new OriginalWhenNotSmallerCompressor(new VideoCompressor()),
      new PassThroughCompressor(),
    );
  }

  compressorFor(file: Blob): MediaCompressor {
    if (animatedImageTypes.includes(file.type)) {
      return this.forEverythingElse;
    }
    if (file.type.startsWith("image/")) {
      return this.forImages;
    }
    if (file.type.startsWith("video/")) {
      return this.forVideos;
    }
    return this.forEverythingElse;
  }
}
