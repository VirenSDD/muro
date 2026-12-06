import { mediaStorageContract } from "@/test/contracts/mediaStorageContract";
import { integrationEnvironment } from "@/test/integration/environment";
import { S3CompatibleMediaStorage } from "./S3CompatibleMediaStorage";

mediaStorageContract(
  async () =>
    new S3CompatibleMediaStorage({
      endpoint: integrationEnvironment.s3Endpoint,
      region: "auto",
      bucket: integrationEnvironment.s3Bucket,
      accessKeyId: integrationEnvironment.s3AccessKeyId,
      secretAccessKey: integrationEnvironment.s3SecretAccessKey,
      uploadUrlLifetimeInSeconds: 60,
      downloadUrlLifetimeInSeconds: 60,
    }),
);
