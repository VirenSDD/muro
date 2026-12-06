import type { MediaStorage } from "@/modules/media/application/MediaStorage";
import { LocalDiskMediaStorage } from "@/modules/media/infrastructure/LocalDiskMediaStorage";
import { S3CompatibleMediaStorage } from "@/modules/media/infrastructure/S3CompatibleMediaStorage";
import type { Clock } from "@/modules/shared/domain/Clock";
import type { Settings } from "./Settings";

export const localMediaRoutePath = "/api/local-media";

export const storageFor = (settings: Settings, clock: Clock): MediaStorage => {
  const { environment } = settings;
  if (environment.MEDIA_STORAGE === "s3") {
    return new S3CompatibleMediaStorage({
      endpoint: environment.S3_ENDPOINT ?? "",
      region: environment.S3_REGION,
      bucket: environment.S3_BUCKET ?? "",
      accessKeyId: environment.S3_ACCESS_KEY_ID ?? "",
      secretAccessKey: environment.S3_SECRET_ACCESS_KEY ?? "",
      uploadUrlLifetimeInSeconds: 15 * 60,
      downloadUrlLifetimeInSeconds: 60 * 60,
    });
  }
  return new LocalDiskMediaStorage(
    {
      directory: environment.LOCAL_MEDIA_DIRECTORY,
      routePath: localMediaRoutePath,
      signingSecret: settings.sessionSecret,
      linkLifetimeInSeconds: 60 * 60,
    },
    clock,
  );
};
