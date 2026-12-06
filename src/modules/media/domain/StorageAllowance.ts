import { DomainError } from "@/modules/shared/domain/DomainError";
import type { MediaUsage } from "./MediaUsage";

export type StoragePressure = "comfortable" | "tight" | "full";

export class InvalidStorageAllowanceError extends DomainError {
  readonly code = "invalid_storage_allowance";

  constructor(gigabytes: number) {
    super(`${gigabytes} GB is not a valid storage allowance`);
  }
}

export class StorageAllowanceExceededError extends DomainError {
  readonly code = "storage_allowance_exceeded";

  constructor(remainingSizeInBytes: number) {
    super(`Only ${remainingSizeInBytes} bytes of storage remain`);
  }
}

const bytesPerGigabyte = 1_000_000_000;
const tightFromFraction = 0.8;

export class StorageAllowance {
  private constructor(readonly sizeInBytes: number) {}

  static ofGigabytes(gigabytes: number): StorageAllowance {
    if (!Number.isFinite(gigabytes) || gigabytes <= 0) {
      throw new InvalidStorageAllowanceError(gigabytes);
    }
    return new StorageAllowance(Math.round(gigabytes * bytesPerGigabyte));
  }

  remainingAfter(usage: MediaUsage): number {
    return Math.max(0, this.sizeInBytes - usage.totalSizeInBytes());
  }

  fractionTakenBy(sizeInBytes: number): number {
    return Math.min(1, sizeInBytes / this.sizeInBytes);
  }

  pressureUnder(usage: MediaUsage): StoragePressure {
    const usedFraction = this.fractionTakenBy(usage.totalSizeInBytes());
    if (usedFraction >= 1) {
      return "full";
    }
    return usedFraction >= tightFromFraction ? "tight" : "comfortable";
  }

  ensureFits(incomingSizeInBytes: number, usage: MediaUsage): void {
    const remaining = this.remainingAfter(usage);
    if (incomingSizeInBytes > remaining) {
      throw new StorageAllowanceExceededError(remaining);
    }
  }
}
