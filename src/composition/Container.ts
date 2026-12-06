import { AuthenticateSession } from "@/modules/access/application/AuthenticateSession";
import { ChangeReaderPassword } from "@/modules/access/application/ChangeReaderPassword";
import { RegisterAuthor } from "@/modules/access/application/RegisterAuthor";
import { SetUpBlog } from "@/modules/access/application/SetUpBlog";
import { SignInAuthor } from "@/modules/access/application/SignInAuthor";
import { UnlockReaderAccess } from "@/modules/access/application/UnlockReaderAccess";
import { HmacSessionSealer } from "@/modules/access/infrastructure/HmacSessionSealer";
import { ScryptPasswordHasher } from "@/modules/access/infrastructure/ScryptPasswordHasher";
import { ConfirmMediaUpload } from "@/modules/media/application/ConfirmMediaUpload";
import { MeasureStorageUsage } from "@/modules/media/application/MeasureStorageUsage";
import { FindMediaKind } from "@/modules/media/application/FindMediaKind";
import type { MediaStorage } from "@/modules/media/application/MediaStorage";
import { RequestMediaUpload } from "@/modules/media/application/RequestMediaUpload";
import { ResolveMediaUrls } from "@/modules/media/application/ResolveMediaUrls";
import { AddPiece } from "@/modules/publishing/application/commands/AddPiece";
import { AttachMediaToPiece } from "@/modules/publishing/application/commands/AttachMediaToPiece";
import { CaptionVideoPiece } from "@/modules/publishing/application/commands/CaptionVideoPiece";
import { ChoosePostCover } from "@/modules/publishing/application/commands/ChoosePostCover";
import { CreateDraftPost } from "@/modules/publishing/application/commands/CreateDraftPost";
import { DeletePost } from "@/modules/publishing/application/commands/DeletePost";
import { DescribeAudioPiece } from "@/modules/publishing/application/commands/DescribeAudioPiece";
import { DescribeImagePiece } from "@/modules/publishing/application/commands/DescribeImagePiece";
import { MovePiece } from "@/modules/publishing/application/commands/MovePiece";
import { PublishPost } from "@/modules/publishing/application/commands/PublishPost";
import { RecordAudioDuration } from "@/modules/publishing/application/commands/RecordAudioDuration";
import { RemovePiece } from "@/modules/publishing/application/commands/RemovePiece";
import { RenamePost } from "@/modules/publishing/application/commands/RenamePost";
import { ResizePiece } from "@/modules/publishing/application/commands/ResizePiece";
import { RewritePostExcerpt } from "@/modules/publishing/application/commands/RewritePostExcerpt";
import { RewriteTextPiece } from "@/modules/publishing/application/commands/RewriteTextPiece";
import { UnpublishPost } from "@/modules/publishing/application/commands/UnpublishPost";
import { FindPostForEditing } from "@/modules/publishing/application/queries/FindPostForEditing";
import { FindPublishedPost } from "@/modules/publishing/application/queries/FindPublishedPost";
import { ListPostsForAuthor } from "@/modules/publishing/application/queries/ListPostsForAuthor";
import { ListPublishedPosts } from "@/modules/publishing/application/queries/ListPublishedPosts";
import { UniqueSlugAllocator } from "@/modules/publishing/application/UniqueSlugAllocator";
import { PostViewAssembler } from "@/modules/publishing/application/views/PostViewAssembler";
import { StorageAllowance } from "@/modules/media/domain/StorageAllowance";
import { LocalDiskMediaStorage } from "@/modules/media/infrastructure/LocalDiskMediaStorage";
import { RandomIdentifierGenerator } from "@/modules/shared/infrastructure/RandomIdentifierGenerator";
import { SystemClock } from "@/modules/shared/infrastructure/SystemClock";
import { MediaCatalogBridge, MediaUrlResolverBridge } from "./ContextBridges";
import { persistenceFor, type Persistence } from "./Persistence";
import type { Settings } from "./Settings";
import { storageFor } from "./Storage";

export interface LocalMediaRequest {
  storageKey: string;
  action: "upload" | "download";
  expiresAt: number;
  signature: string;
}

export interface LocalMediaGateway {
  authorizes(request: LocalMediaRequest): boolean;
  write(storageKey: string, bytes: Uint8Array): Promise<void>;
  read(storageKey: string): Promise<Uint8Array>;
}

export class Container {
  readonly storage: MediaStorage;
  readonly localMedia: LocalMediaGateway | null;
  readonly blog: { name: string; tagline: string };
  readonly access;
  readonly media;
  readonly publishing;

  constructor(
    readonly settings: Settings,
    persistence: Persistence = persistenceFor(settings.environment),
  ) {
    const clock = new SystemClock();
    const identifiers = new RandomIdentifierGenerator();
    const hasher = new ScryptPasswordHasher();
    const sealer = new HmacSessionSealer(settings.sessionSecret);
    const lifetimes = {
      readerSessionInDays: settings.environment.READER_SESSION_DAYS,
      authorSessionInDays: settings.environment.AUTHOR_SESSION_DAYS,
    };
    this.storage = storageFor(settings, clock);
    this.localMedia = this.storage instanceof LocalDiskMediaStorage ? this.storage : null;
    this.blog = { name: settings.environment.BLOG_NAME, tagline: settings.environment.BLOG_TAGLINE };

    const { posts, mediaAssets, authors, readerAccess } = persistence;

    const changeReaderPassword = new ChangeReaderPassword(readerAccess, hasher);
    const registerAuthor = new RegisterAuthor(authors, hasher, identifiers);

    this.access = {
      unlockReaderAccess: new UnlockReaderAccess(readerAccess, hasher, sealer, clock, lifetimes),
      signInAuthor: new SignInAuthor(authors, hasher, sealer, clock, lifetimes),
      authenticateSession: new AuthenticateSession(sealer, authors, readerAccess, clock),
      changeReaderPassword,
      setUpBlog: new SetUpBlog(settings.environment.SETUP_TOKEN, registerAuthor, changeReaderPassword),
      hasAuthor: () => authors.exists(),
    };

    const storageAllowance = StorageAllowance.ofGigabytes(settings.environment.MEDIA_STORAGE_ALLOWANCE_GB);

    this.media = {
      requestMediaUpload: new RequestMediaUpload(mediaAssets, this.storage, storageAllowance, identifiers, clock),
      measureStorageUsage: new MeasureStorageUsage(mediaAssets, storageAllowance),
      confirmMediaUpload: new ConfirmMediaUpload(mediaAssets, this.storage),
      resolveMediaUrls: new ResolveMediaUrls(mediaAssets, this.storage),
      findMediaKind: new FindMediaKind(mediaAssets),
    };

    const slugs = new UniqueSlugAllocator(posts);
    const views = new PostViewAssembler(new MediaUrlResolverBridge(this.media.resolveMediaUrls));

    this.publishing = {
      createDraftPost: new CreateDraftPost(posts, slugs, identifiers, clock),
      renamePost: new RenamePost(posts, slugs),
      rewritePostExcerpt: new RewritePostExcerpt(posts),
      addPiece: new AddPiece(posts, identifiers),
      removePiece: new RemovePiece(posts),
      movePiece: new MovePiece(posts),
      resizePiece: new ResizePiece(posts),
      rewriteTextPiece: new RewriteTextPiece(posts),
      describeImagePiece: new DescribeImagePiece(posts),
      captionVideoPiece: new CaptionVideoPiece(posts),
      describeAudioPiece: new DescribeAudioPiece(posts),
      recordAudioDuration: new RecordAudioDuration(posts),
      attachMediaToPiece: new AttachMediaToPiece(posts, new MediaCatalogBridge(this.media.findMediaKind)),
      choosePostCover: new ChoosePostCover(posts),
      publishPost: new PublishPost(posts, clock),
      unpublishPost: new UnpublishPost(posts),
      deletePost: new DeletePost(posts),
      listPublishedPosts: new ListPublishedPosts(posts, views),
      findPublishedPost: new FindPublishedPost(posts, views),
      listPostsForAuthor: new ListPostsForAuthor(posts, views),
      findPostForEditing: new FindPostForEditing(posts, views),
    };
  }
}
