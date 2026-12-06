import { beforeEach, describe, expect, it } from "vitest";
import { AudioPiece } from "@/modules/publishing/domain/piece/AudioPiece";
import { ImagePiece } from "@/modules/publishing/domain/piece/ImagePiece";
import { MediaReference } from "@/modules/publishing/domain/piece/MediaReference";
import { PieceId } from "@/modules/publishing/domain/piece/PieceId";
import { PieceWidth } from "@/modules/publishing/domain/piece/PieceWidth";
import { TextPiece } from "@/modules/publishing/domain/piece/TextPiece";
import { VideoPiece } from "@/modules/publishing/domain/piece/VideoPiece";
import { Post } from "@/modules/publishing/domain/post/Post";
import { PostId } from "@/modules/publishing/domain/post/PostId";
import type { PostRepository } from "@/modules/publishing/domain/post/PostRepository";
import { PostSlug } from "@/modules/publishing/domain/post/PostSlug";
import { PostTitle } from "@/modules/publishing/domain/post/PostTitle";

const draft = (id: string, title: string, createdAt: string) => {
  const postTitle = PostTitle.of(title);
  return Post.draft(PostId.of(id), postTitle, PostSlug.fromTitle(postTitle), new Date(createdAt));
};

const fullyBuiltPost = () => {
  const post = draft("post-0001", "Primer día en Lisboa", "2026-11-12T09:00:00Z");
  const text = TextPiece.blank(PieceId.of("piece-0001"));
  text.rewrite("Llegamos tarde.\n\nLa ciudad olía a mar.");
  const image = ImagePiece.blank(PieceId.of("piece-0002"));
  image.attach(MediaReference.of("media-0001"), "image");
  image.describe("Tranvía amarillo", "Subiendo a Alfama");
  image.resizeTo(PieceWidth.half);
  const video = VideoPiece.blank(PieceId.of("piece-0003"));
  video.attach(MediaReference.of("media-0002"), "video");
  const audio = AudioPiece.blank(PieceId.of("piece-0004"));
  audio.attach(MediaReference.of("media-0003"), "audio");
  audio.retitle("Pensando en voz alta");
  audio.recordDuration(134);
  [text, image, video, audio].forEach((piece) => post.addPiece(piece));
  post.chooseCover(PieceId.of("piece-0002"));
  post.rewriteExcerpt("Un día largo y feliz.");
  post.publish(new Date("2026-11-12T20:00:00Z"));
  return post;
};

export const postRepositoryContract = (createRepository: () => Promise<PostRepository>) => {
  describe("PostRepository contract", () => {
    let repository: PostRepository;

    beforeEach(async () => {
      repository = await createRepository();
    });

    it("stores every kind of piece in order and gives it back unchanged", async () => {
      const post = fullyBuiltPost();

      await repository.save(post);

      expect((await repository.findById(post.id))?.toPrimitives()).toEqual(post.toPrimitives());
      expect((await repository.findBySlug(post.slug))?.id.value).toBe("post-0001");
    });

    it("replaces the pieces when a post is saved again", async () => {
      const post = fullyBuiltPost();
      await repository.save(post);

      post.removePiece(PieceId.of("piece-0003"));
      post.movePiece(PieceId.of("piece-0004"), 0);
      await repository.save(post);

      const stored = await repository.findById(post.id);
      expect(stored?.pieces.map((piece) => piece.id.value)).toEqual(["piece-0004", "piece-0001", "piece-0002"]);
    });

    it("lists published posts newest first and every post for the author", async () => {
      const older = draft("post-0010", "Antiguo", "2026-10-01T09:00:00Z");
      older.addPiece(TextPiece.fromPrimitives({ type: "text", id: "piece-0010", width: "full", body: "Hola" }));
      older.publish(new Date("2026-10-01T10:00:00Z"));
      const draftOnly = draft("post-0011", "Borrador", "2026-12-01T09:00:00Z");
      const newest = fullyBuiltPost();
      await Promise.all([older, draftOnly, newest].map((post) => repository.save(post)));

      expect((await repository.listPublishedNewestFirst()).map((post) => post.id.value)).toEqual([
        "post-0001",
        "post-0010",
      ]);
      expect((await repository.listAllNewestFirst()).map((post) => post.id.value)).toEqual([
        "post-0011",
        "post-0001",
        "post-0010",
      ]);
    });

    it("forgets deleted posts together with their pieces", async () => {
      const post = fullyBuiltPost();
      await repository.save(post);

      await repository.delete(post.id);

      expect(await repository.findById(post.id)).toBeNull();
      expect(await repository.findBySlug(post.slug)).toBeNull();
    });

    it("answers null for unknown posts", async () => {
      expect(await repository.findById(PostId.of("post-unknown"))).toBeNull();
      expect(await repository.findBySlug(PostSlug.of("no-existe"))).toBeNull();
    });
  });
};
