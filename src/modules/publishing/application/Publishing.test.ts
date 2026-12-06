import { beforeEach, describe, expect, it } from "vitest";
import { ConfirmMediaUpload } from "@/modules/media/application/ConfirmMediaUpload";
import { FindMediaKind } from "@/modules/media/application/FindMediaKind";
import { RequestMediaUpload } from "@/modules/media/application/RequestMediaUpload";
import { ResolveMediaUrls } from "@/modules/media/application/ResolveMediaUrls";
import { StorageAllowance } from "@/modules/media/domain/StorageAllowance";
import { InMemoryMediaAssetRepository } from "@/modules/media/infrastructure/InMemoryMediaAssetRepository";
import { MediaCatalogBridge, MediaUrlResolverBridge } from "@/composition/ContextBridges";
import { FakeMediaStorage } from "@/test/FakeMediaStorage";
import { FixedClock } from "@/test/FixedClock";
import { SequentialIdentifierGenerator } from "@/test/SequentialIdentifierGenerator";
import { InMemoryPostRepository } from "../infrastructure/InMemoryPostRepository";
import { AddPiece } from "./commands/AddPiece";
import { AttachMediaToPiece, MediaNotAvailableError } from "./commands/AttachMediaToPiece";
import { CreateDraftPost } from "./commands/CreateDraftPost";
import { PublishPost } from "./commands/PublishPost";
import { RewriteTextPiece } from "./commands/RewriteTextPiece";
import { FindPublishedPost } from "./queries/FindPublishedPost";
import { ListPublishedPosts } from "./queries/ListPublishedPosts";
import { UniqueSlugAllocator } from "./UniqueSlugAllocator";
import { PostViewAssembler } from "./views/PostViewAssembler";

const buildPublishing = () => {
  const posts = new InMemoryPostRepository();
  const assets = new InMemoryMediaAssetRepository();
  const storage = new FakeMediaStorage();
  const identifiers = new SequentialIdentifierGenerator();
  const clock = new FixedClock();
  const views = new PostViewAssembler(new MediaUrlResolverBridge(new ResolveMediaUrls(assets, storage)));
  return {
    storage,
    createDraftPost: new CreateDraftPost(posts, new UniqueSlugAllocator(posts), identifiers, clock),
    addPiece: new AddPiece(posts, identifiers),
    rewriteTextPiece: new RewriteTextPiece(posts),
    attachMediaToPiece: new AttachMediaToPiece(posts, new MediaCatalogBridge(new FindMediaKind(assets))),
    publishPost: new PublishPost(posts, clock),
    requestMediaUpload: new RequestMediaUpload(assets, storage, StorageAllowance.ofGigabytes(10), identifiers, clock),
    confirmMediaUpload: new ConfirmMediaUpload(assets, storage),
    listPublishedPosts: new ListPublishedPosts(posts, views),
    findPublishedPost: new FindPublishedPost(posts, views),
  };
};

describe("Publishing a post built from pieces", () => {
  let publishing: ReturnType<typeof buildPublishing>;

  beforeEach(() => {
    publishing = buildPublishing();
  });

  it("gives each post a unique slug", async () => {
    await publishing.createDraftPost.execute({ title: "Domingo" });
    const { postId } = await publishing.createDraftPost.execute({ title: "Domingo" });
    const { pieceId } = await publishing.addPiece.execute({ postId, type: "text" });
    await publishing.rewriteTextPiece.execute({ postId, pieceId, body: "Hola" });
    await publishing.publishPost.execute({ postId });

    expect(await publishing.findPublishedPost.execute({ slug: "domingo-2" })).toMatchObject({ title: "Domingo" });
  });

  it("refuses media that never reached storage", async () => {
    const { postId } = await publishing.createDraftPost.execute({ title: "Fotos" });
    const { pieceId } = await publishing.addPiece.execute({ postId, type: "image" });
    const ticket = await publishing.requestMediaUpload.execute({ contentType: "image/jpeg", sizeInBytes: 2048 });

    await expect(
      publishing.attachMediaToPiece.execute({ postId, pieceId, mediaId: ticket.mediaId }),
    ).rejects.toBeInstanceOf(MediaNotAvailableError);
  });

  it("shows published pieces with signed media urls", async () => {
    const { postId } = await publishing.createDraftPost.execute({ title: "Lisboa" });
    const { pieceId: textId } = await publishing.addPiece.execute({ postId, type: "text" });
    const { pieceId: imageId } = await publishing.addPiece.execute({ postId, type: "image" });
    await publishing.rewriteTextPiece.execute({ postId, pieceId: textId, body: "Llegamos tarde." });
    const ticket = await publishing.requestMediaUpload.execute({ contentType: "image/webp", sizeInBytes: 4096 });
    publishing.storage.receive(`image/${ticket.mediaId}`);
    await publishing.confirmMediaUpload.execute({ mediaId: ticket.mediaId });
    await publishing.attachMediaToPiece.execute({ postId, pieceId: imageId, mediaId: ticket.mediaId });
    await publishing.publishPost.execute({ postId });

    const post = await publishing.findPublishedPost.execute({ slug: "lisboa" });
    const summaries = await publishing.listPublishedPosts.execute();

    expect(post?.pieces).toEqual([
      expect.objectContaining({ type: "text", paragraphs: ["Llegamos tarde."] }),
      expect.objectContaining({ type: "image", imageUrl: `https://storage.test/image/${ticket.mediaId}?signed` }),
    ]);
    expect(summaries.map((summary) => summary.pieceTypes)).toEqual([["text", "image"]]);
  });

  it("hides drafts from readers", async () => {
    await publishing.createDraftPost.execute({ title: "Borrador" });

    expect(await publishing.findPublishedPost.execute({ slug: "borrador" })).toBeNull();
    expect(await publishing.listPublishedPosts.execute()).toEqual([]);
  });
});
