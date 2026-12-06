import type { FindMediaKind } from "@/modules/media/application/FindMediaKind";
import type { ResolveMediaUrls } from "@/modules/media/application/ResolveMediaUrls";
import type { MediaCatalog } from "@/modules/publishing/application/ports/MediaCatalog";
import type { MediaUrlResolver } from "@/modules/publishing/application/ports/MediaUrlResolver";
import type { MediaKindValue } from "@/modules/publishing/domain/piece/MediaReference";

export class MediaCatalogBridge implements MediaCatalog {
  constructor(private readonly findMediaKind: FindMediaKind) {}

  kindOfReadyMedia(mediaId: string): Promise<MediaKindValue | null> {
    return this.findMediaKind.execute({ mediaId });
  }
}

export class MediaUrlResolverBridge implements MediaUrlResolver {
  constructor(private readonly resolveMediaUrls: ResolveMediaUrls) {}

  urlsFor(mediaIds: string[]): Promise<Map<string, string>> {
    return this.resolveMediaUrls.execute({ mediaIds });
  }
}
