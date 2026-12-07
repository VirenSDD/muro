import type { FrameSize } from "./FrameSize";
import { videoTarget } from "./videoCompressionMessages";

interface VideoDescription {
  codec: string | null;
  frameSize: FrameSize;
  sizeInBytes: number;
  durationInSeconds: number;
}

const widelyPlayableCodec = "avc";
const toleratedExcess = 1.25;

export class VideoWorthCompressing {
  constructor(private readonly video: VideoDescription) {}

  decide(): boolean {
    return !this.playsEverywhere() || !this.fitsTheTargetFrame() || !this.isAlreadyLight();
  }

  private playsEverywhere(): boolean {
    return this.video.codec === widelyPlayableCodec;
  }

  private fitsTheTargetFrame(): boolean {
    return this.video.frameSize.fitsWithin(videoTarget.longestSideAllowed);
  }

  private isAlreadyLight(): boolean {
    if (this.video.durationInSeconds <= 0) {
      return false;
    }
    const bitsPerSecond = (this.video.sizeInBytes * 8) / this.video.durationInSeconds;
    const targetBitsPerSecond = videoTarget.videoBitsPerSecond + videoTarget.audioBitsPerSecond;
    return bitsPerSecond <= targetBitsPerSecond * toleratedExcess;
  }
}
