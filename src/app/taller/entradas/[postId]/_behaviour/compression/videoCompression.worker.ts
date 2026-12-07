import { ALL_FORMATS, BlobSource, BufferTarget, Conversion, Input, Mp4OutputFormat, Output } from "mediabunny";
import { FrameSize } from "./FrameSize";
import { videoTarget, type VideoCompressionReply, type VideoCompressionRequest } from "./videoCompressionMessages";
import { VideoWorthCompressing } from "./VideoWorthCompressing";

const reply = (message: VideoCompressionReply, transferred: Transferable[] = []) =>
  (self as unknown as Worker).postMessage(message, transferred);

const compress = async (file: Blob): Promise<VideoCompressionReply> => {
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
  const track = await input.getPrimaryVideoTrack();
  if (!track) {
    return { outcome: "kept-original" };
  }
  const sourceFrame = FrameSize.of(await track.getDisplayWidth(), await track.getDisplayHeight());
  const worthIt = new VideoWorthCompressing({
    codec: track.codec,
    frameSize: sourceFrame,
    sizeInBytes: file.size,
    durationInSeconds: await input.computeDuration(),
  });
  if (!worthIt.decide()) {
    return { outcome: "kept-original" };
  }

  const targetFrame = sourceFrame.fittingWithin(videoTarget.longestSideAllowed).withEvenSides();
  const target = new BufferTarget();
  const conversion = await Conversion.init({
    input,
    output: new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target }),
    tracks: "primary",
    video: {
      codec: "avc",
      width: targetFrame.width,
      height: targetFrame.height,
      fit: "contain",
      bitrate: videoTarget.videoBitsPerSecond,
    },
    audio: (audioTrack) =>
      audioTrack.codec === videoTarget.audioCodec
        ? { codec: videoTarget.audioCodec }
        : { codec: videoTarget.audioCodec, bitrate: videoTarget.audioBitsPerSecond },
    showWarnings: false,
  });
  if (!conversion.isValid || conversion.discardedTracks.length > 0) {
    return { outcome: "kept-original" };
  }
  conversion.onProgress = (fraction) => reply({ outcome: "progress", fraction });
  await conversion.execute();
  return target.buffer
    ? { outcome: "compressed", contentType: videoTarget.contentType, bytes: target.buffer }
    : { outcome: "kept-original" };
};

self.onmessage = async (event: MessageEvent<VideoCompressionRequest>) => {
  try {
    const outcome = await compress(event.data.file);
    reply(outcome, outcome.outcome === "compressed" ? [outcome.bytes] : []);
  } catch {
    reply({ outcome: "kept-original" });
  }
};
