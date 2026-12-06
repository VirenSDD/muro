import { MediaKind, type MediaKindValue } from "./MediaKind";

export interface MediaKindUsage {
  kind: MediaKindValue;
  fileCount: number;
  sizeInBytes: number;
}

export class MediaUsage {
  private constructor(private readonly usageByKind: ReadonlyMap<MediaKindValue, MediaKindUsage>) {}

  static of(measurements: MediaKindUsage[]): MediaUsage {
    return new MediaUsage(new Map(measurements.map((measurement) => [measurement.kind, measurement])));
  }

  static empty(): MediaUsage {
    return MediaUsage.of([]);
  }

  ofKind(kind: MediaKind): MediaKindUsage {
    return (
      this.usageByKind.get(kind.value) ?? {
        kind: kind.value,
        fileCount: 0,
        sizeInBytes: 0,
      }
    );
  }

  totalSizeInBytes(): number {
    return MediaKind.all().reduce((total, kind) => total + this.ofKind(kind).sizeInBytes, 0);
  }

  totalFileCount(): number {
    return MediaKind.all().reduce((total, kind) => total + this.ofKind(kind).fileCount, 0);
  }
}
