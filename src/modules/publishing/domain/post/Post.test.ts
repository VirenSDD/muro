import { describe, expect, it } from "vitest";
import { ImagePiece } from "../piece/ImagePiece";
import { MediaReference } from "../piece/MediaReference";
import { PieceId } from "../piece/PieceId";
import { TextPiece } from "../piece/TextPiece";
import { Post } from "./Post";
import { InvalidCoverError, PieceTypeMismatchError, PostNotReadyToPublishError } from "./PostErrors";
import { PostId } from "./PostId";
import { PostSlug } from "./PostSlug";
import { PostTitle } from "./PostTitle";

const draftPost = () => {
  const title = PostTitle.of("Primer día en Lisboa");
  return Post.draft(PostId.of("post-0001"), title, PostSlug.fromTitle(title), new Date("2026-11-12T09:00:00Z"));
};

const writtenText = (id: string, body = "Some words") => {
  const piece = TextPiece.blank(PieceId.of(id));
  piece.rewrite(body);
  return piece;
};

const imageWithMedia = (id: string) => {
  const piece = ImagePiece.blank(PieceId.of(id));
  piece.attach(MediaReference.of("media-0001"), "image");
  return piece;
};

describe("Post", () => {
  it("derives a readable slug from its title", () => {
    expect(draftPost().slug.value).toBe("primer-dia-en-lisboa");
  });

  it("refuses to publish while empty or with unfinished pieces", () => {
    const post = draftPost();
    expect(() => post.publish(new Date())).toThrow(PostNotReadyToPublishError);

    post.addPiece(TextPiece.blank(PieceId.of("piece-0001")));
    expect(() => post.publish(new Date())).toThrow(PostNotReadyToPublishError);
  });

  it("keeps the first publication date when published again", () => {
    const post = draftPost();
    post.addPiece(writtenText("piece-0001"));
    const firstPublication = new Date("2026-11-12T10:00:00Z");

    post.publish(firstPublication);
    post.unpublish();
    post.publish(new Date("2026-11-20T10:00:00Z"));

    expect(post.isPublished()).toBe(true);
    expect(post.publishedAt).toEqual(firstPublication);
  });

  it("reorders pieces", () => {
    const post = draftPost();
    post.addPiece(writtenText("piece-0001"));
    post.addPiece(writtenText("piece-0002"));
    post.addPiece(writtenText("piece-0003"));

    post.movePiece(PieceId.of("piece-0003"), 0);

    expect(post.pieces.map((piece) => piece.id.value)).toEqual(["piece-0003", "piece-0001", "piece-0002"]);
  });

  it("only accepts an image with media as cover and forgets it when removed", () => {
    const post = draftPost();
    post.addPiece(writtenText("piece-0001"));
    post.addPiece(imageWithMedia("piece-0002"));

    expect(() => post.chooseCover(PieceId.of("piece-0001"))).toThrow(InvalidCoverError);

    post.chooseCover(PieceId.of("piece-0002"));
    expect(post.cover?.id.value).toBe("piece-0002");

    post.removePiece(PieceId.of("piece-0002"));
    expect(post.cover).toBeNull();
  });

  it("gives access to a piece by its type", () => {
    const post = draftPost();
    post.addPiece(writtenText("piece-0001"));

    expect(post.pieceOfType(PieceId.of("piece-0001"), "text").body).toBe("Some words");
    expect(() => post.pieceOfType(PieceId.of("piece-0001"), "image")).toThrow(PieceTypeMismatchError);
  });

  it("survives a round trip through primitives", () => {
    const post = draftPost();
    post.addPiece(writtenText("piece-0001"));
    post.addPiece(imageWithMedia("piece-0002"));
    post.chooseCover(PieceId.of("piece-0002"));

    expect(Post.fromPrimitives(post.toPrimitives()).toPrimitives()).toEqual(post.toPrimitives());
  });
});
