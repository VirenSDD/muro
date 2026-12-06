import type { MediaKindValue } from "../../domain/MediaKind";
import type { StoragePressure } from "../../domain/StorageAllowance";

export interface MediaKindUsageView {
  kind: MediaKindValue;
  fileCount: number;
  usedBytes: number;
  shareOfAllowance: number;
  largestFileAllowedInBytes: number;
}

export interface StorageUsageView {
  usedBytes: number;
  allowanceBytes: number;
  remainingBytes: number;
  usedFraction: number;
  fileCount: number;
  pressure: StoragePressure;
  kinds: MediaKindUsageView[];
}
