import { describe, expect, it } from "vitest";
import { AudioPiece } from "./AudioPiece";
import { ImagePiece } from "./ImagePiece";
import { IncompatibleMediaError } from "./MediaPiece";
import { MediaReference } from "./MediaReference";
import { PieceFactory } from "./PieceFactory";
import { PieceId } from "./PieceId";
import { PieceWidth } from "./PieceWidth";
import { TextPiece } from "./TextPiece";

const pieceId = PieceId.of("piece-0001");
const mediaId = MediaReference.of("media-0001");

describe("Piece", () => {
  it("considers a text piece ready once it has some written paragraph", () => {
    const piece = TextPiece.blank(pieceId);
    expect(piece.isReadyToPublish()).toBe(false);

    piece.rewrite("First paragraph\n\n   \n\nSecond paragraph");

    expect(piece.isReadyToPublish()).toBe(true);
    expect(piece.paragraphs()).toEqual(["First paragraph", "Second paragraph"]);
  });

  it("only accepts media of the kind the piece holds", () => {
    const piece = ImagePiece.blank(pieceId);

    expect(() => piece.attach(mediaId, "audio")).toThrow(IncompatibleMediaError);

    piece.attach(mediaId, "image");
    expect(piece.isReadyToPublish()).toBe(true);
    expect(piece.referencedMedia()).toEqual([mediaId]);
  });

  it("lets only images with media act as cover", () => {
    const image = ImagePiece.blank(pieceId);
    const audio = AudioPiece.blank(PieceId.of("piece-0002"));
    audio.attach(mediaId, "audio");

    expect(image.canBeCover()).toBe(false);
    image.attach(mediaId, "image");
    expect(image.canBeCover()).toBe(true);
    expect(audio.canBeCover()).toBe(false);
  });

  it("rebuilds every kind of piece from its primitives", () => {
    const audio = AudioPiece.blank(pieceId);
    audio.attach(mediaId, "audio");
    audio.retitle("Thinking out loud");
    audio.recordDuration(134.4);
    audio.resizeTo(PieceWidth.third);

    const rebuilt = PieceFactory.fromPrimitives(audio.toPrimitives());

    expect(rebuilt).toBeInstanceOf(AudioPiece);
    expect(rebuilt.toPrimitives()).toEqual({
      type: "audio",
      id: "piece-0001",
      width: "third",
      mediaId: "media-0001",
      title: "Thinking out loud",
      durationInSeconds: 134,
    });
  });

  it("creates a blank piece of every supported type", () => {
    const types = PieceFactory.supportedTypes();

    expect(types).toEqual(["text", "image", "video", "audio"]);
    expect(types.map((type) => PieceFactory.blank(type, pieceId).type)).toEqual(types);
  });
});
