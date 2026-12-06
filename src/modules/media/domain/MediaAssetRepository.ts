import type { MediaAsset } from "./MediaAsset";
import type { MediaId } from "./MediaId";
import type { MediaUsage } from "./MediaUsage";

export interface MediaAssetRepository {
  save(asset: MediaAsset): Promise<void>;
  findById(id: MediaId): Promise<MediaAsset | null>;
  findManyByIds(ids: MediaId[]): Promise<MediaAsset[]>;
  measureUsageOfUploadedAssets(): Promise<MediaUsage>;
}
