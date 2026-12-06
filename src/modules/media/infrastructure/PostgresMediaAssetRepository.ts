import { count, eq, inArray, sum } from "drizzle-orm";
import type { PostgresDatabase } from "@/modules/shared/infrastructure/postgres/PostgresDatabase";
import { mediaAssets } from "@/modules/shared/infrastructure/postgres/schema";
import { MediaAsset } from "../domain/MediaAsset";
import type { MediaAssetRepository } from "../domain/MediaAssetRepository";
import type { MediaId } from "../domain/MediaId";
import { MediaUsage } from "../domain/MediaUsage";

export class PostgresMediaAssetRepository implements MediaAssetRepository {
  constructor(private readonly database: PostgresDatabase) {}

  async save(asset: MediaAsset): Promise<void> {
    const record = asset.toPrimitives();
    await this.database.insert(mediaAssets).values(record).onConflictDoUpdate({ target: mediaAssets.id, set: record });
  }

  async findById(id: MediaId): Promise<MediaAsset | null> {
    const [record] = await this.database.select().from(mediaAssets).where(eq(mediaAssets.id, id.value));
    return record ? MediaAsset.fromPrimitives(record) : null;
  }

  async findManyByIds(ids: MediaId[]): Promise<MediaAsset[]> {
    if (ids.length === 0) {
      return [];
    }
    const records = await this.database
      .select()
      .from(mediaAssets)
      .where(
        inArray(
          mediaAssets.id,
          ids.map((id) => id.value),
        ),
      );
    return records.map((record) => MediaAsset.fromPrimitives(record));
  }

  async measureUsageOfUploadedAssets(): Promise<MediaUsage> {
    const records = await this.database
      .select({
        kind: mediaAssets.kind,
        fileCount: count(),
        sizeInBytes: sum(mediaAssets.sizeInBytes),
      })
      .from(mediaAssets)
      .where(eq(mediaAssets.status, "ready"))
      .groupBy(mediaAssets.kind);
    return MediaUsage.of(
      records.map((record) => ({
        kind: record.kind,
        fileCount: record.fileCount,
        sizeInBytes: Number(record.sizeInBytes ?? 0),
      })),
    );
  }
}
