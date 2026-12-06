import type { AuthorRepository } from "@/modules/access/domain/AuthorRepository";
import type { ReaderAccessRepository } from "@/modules/access/domain/ReaderAccessRepository";
import { InMemoryAuthorRepository } from "@/modules/access/infrastructure/InMemoryAuthorRepository";
import { InMemoryReaderAccessRepository } from "@/modules/access/infrastructure/InMemoryReaderAccessRepository";
import { PostgresAuthorRepository } from "@/modules/access/infrastructure/PostgresAuthorRepository";
import { PostgresReaderAccessRepository } from "@/modules/access/infrastructure/PostgresReaderAccessRepository";
import type { MediaAssetRepository } from "@/modules/media/domain/MediaAssetRepository";
import { InMemoryMediaAssetRepository } from "@/modules/media/infrastructure/InMemoryMediaAssetRepository";
import { PostgresMediaAssetRepository } from "@/modules/media/infrastructure/PostgresMediaAssetRepository";
import type { PostRepository } from "@/modules/publishing/domain/post/PostRepository";
import { InMemoryPostRepository } from "@/modules/publishing/infrastructure/InMemoryPostRepository";
import { PostgresPostRepository } from "@/modules/publishing/infrastructure/PostgresPostRepository";
import { connectToPostgres } from "@/modules/shared/infrastructure/postgres/PostgresDatabase";
import type { Environment } from "./Settings";

export interface Persistence {
  posts: PostRepository;
  mediaAssets: MediaAssetRepository;
  authors: AuthorRepository;
  readerAccess: ReaderAccessRepository;
}

export class InMemoryPersistence implements Persistence {
  readonly posts = new InMemoryPostRepository();
  readonly mediaAssets = new InMemoryMediaAssetRepository();
  readonly authors = new InMemoryAuthorRepository();
  readonly readerAccess = new InMemoryReaderAccessRepository();
}

export class PostgresPersistence implements Persistence {
  readonly posts: PostRepository;
  readonly mediaAssets: MediaAssetRepository;
  readonly authors: AuthorRepository;
  readonly readerAccess: ReaderAccessRepository;

  constructor(connectionString: string) {
    const { database } = connectToPostgres(connectionString);
    this.posts = new PostgresPostRepository(database);
    this.mediaAssets = new PostgresMediaAssetRepository(database);
    this.authors = new PostgresAuthorRepository(database);
    this.readerAccess = new PostgresReaderAccessRepository(database);
  }
}

export const persistenceFor = (environment: Environment): Persistence =>
  environment.DATA_STORE === "postgres" && environment.DATABASE_URL
    ? new PostgresPersistence(environment.DATABASE_URL)
    : new InMemoryPersistence();
