import type { MediaKindValue } from "../../domain/piece/MediaReference";

export interface MediaCatalog {
  kindOfReadyMedia(mediaId: string): Promise<MediaKindValue | null>;
}
