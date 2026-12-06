import { asc, desc, eq, inArray } from "drizzle-orm";
import type { PostgresDatabase } from "@/modules/shared/infrastructure/postgres/PostgresDatabase";
import { pieces, posts } from "@/modules/shared/infrastructure/postgres/schema";
import { Post } from "../domain/post/Post";
import type { PostId } from "../domain/post/PostId";
import type { PostRepository } from "../domain/post/PostRepository";
import type { PostSlug } from "../domain/post/PostSlug";
import { PieceRecordMapper, type PieceRecord } from "./PieceRecordMapper";

type PostRecord = typeof posts.$inferSelect;

export class PostgresPostRepository implements PostRepository {
  constructor(private readonly database: PostgresDatabase) {}

  async save(post: Post): Promise<void> {
    const { pieces: piecePrimitives, ...postFields } = post.toPrimitives();
    await this.database.transaction(async (transaction) => {
      await transaction
        .insert(posts)
        .values(postFields)
        .onConflictDoUpdate({ target: posts.id, set: postFields });
      await transaction.delete(pieces).where(eq(pieces.postId, postFields.id));
      if (piecePrimitives.length > 0) {
        await transaction
          .insert(pieces)
          .values(piecePrimitives.map((piece, position) => PieceRecordMapper.toRecord(postFields.id, position, piece)));
      }
    });
  }

  async delete(id: PostId): Promise<void> {
    await this.database.delete(posts).where(eq(posts.id, id.value));
  }

  async findById(id: PostId): Promise<Post | null> {
    const [record] = await this.database.select().from(posts).where(eq(posts.id, id.value));
    return record ? (await this.hydrate([record]))[0] : null;
  }

  async findBySlug(slug: PostSlug): Promise<Post | null> {
    const [record] = await this.database.select().from(posts).where(eq(posts.slug, slug.value));
    return record ? (await this.hydrate([record]))[0] : null;
  }

  async listPublishedNewestFirst(): Promise<Post[]> {
    const records = await this.database
      .select()
      .from(posts)
      .where(eq(posts.status, "published"))
      .orderBy(desc(posts.publishedAt));
    return this.hydrate(records);
  }

  async listAllNewestFirst(): Promise<Post[]> {
    return this.hydrate(await this.database.select().from(posts).orderBy(desc(posts.createdAt)));
  }

  private async hydrate(records: PostRecord[]): Promise<Post[]> {
    if (records.length === 0) {
      return [];
    }
    const pieceRecords = await this.database
      .select()
      .from(pieces)
      .where(
        inArray(
          pieces.postId,
          records.map((record) => record.id),
        ),
      )
      .orderBy(asc(pieces.position));
    const piecesByPost = Map.groupBy(pieceRecords, (piece: PieceRecord) => piece.postId);
    return records.map((record) =>
      Post.fromPrimitives({
        ...record,
        pieces: (piecesByPost.get(record.id) ?? []).map((piece) => PieceRecordMapper.toPrimitives(piece)),
      }),
    );
  }
}
