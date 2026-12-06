import { allowBrowserAccessFrom } from "../src/modules/media/infrastructure/S3BucketBrowserAccess.ts";

const origins = process.argv.slice(2);
const { S3_ENDPOINT, S3_REGION, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY } = process.env;

if (origins.length === 0 || !S3_ENDPOINT || !S3_BUCKET || !S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY) {
  console.error("Usage: npm run storage:allow-browser-uploads -- <origin> [...origins]  (needs the S3_* variables)");
  process.exit(1);
}

await allowBrowserAccessFrom(
  {
    endpoint: S3_ENDPOINT,
    region: S3_REGION ?? "auto",
    bucket: S3_BUCKET,
    accessKeyId: S3_ACCESS_KEY_ID,
    secretAccessKey: S3_SECRET_ACCESS_KEY,
  },
  origins,
);
console.log(`Bucket ${S3_BUCKET} accepts browser uploads from ${origins.join(", ")}`);
