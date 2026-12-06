import type { MediaAssetRepository } from "../domain/MediaAssetRepository";
import { MediaKind } from "../domain/MediaKind";
import type { StorageAllowance } from "../domain/StorageAllowance";
import type { StorageUsageView } from "./views/StorageUsageView";

export class MeasureStorageUsage {
  constructor(
    private readonly assets: MediaAssetRepository,
    private readonly allowance: StorageAllowance,
  ) {}

  async execute(): Promise<StorageUsageView> {
    const usage = await this.assets.measureUsageOfUploadedAssets();
    return {
      usedBytes: usage.totalSizeInBytes(),
      allowanceBytes: this.allowance.sizeInBytes,
      remainingBytes: this.allowance.remainingAfter(usage),
      usedFraction: this.allowance.fractionTakenBy(usage.totalSizeInBytes()),
      fileCount: usage.totalFileCount(),
      pressure: this.allowance.pressureUnder(usage),
      kinds: MediaKind.all().map((kind) => {
        const { fileCount, sizeInBytes } = usage.ofKind(kind);
        return {
          kind: kind.value,
          fileCount,
          usedBytes: sizeInBytes,
          shareOfAllowance: this.allowance.fractionTakenBy(sizeInBytes),
          largestFileAllowedInBytes: kind.maximumSizeInBytes,
        };
      }),
    };
  }
}
