export const integrationEnvironment = {
  databaseUrl: process.env.TEST_DATABASE_URL ?? "postgres://muro:muro-local-only@localhost:5432/muro_test",
  s3Endpoint: process.env.TEST_S3_ENDPOINT ?? "http://localhost:8333",
  s3Bucket: process.env.TEST_S3_BUCKET ?? "muro-media-test",
  s3AccessKeyId: process.env.TEST_S3_ACCESS_KEY_ID ?? "muro-local-access",
  s3SecretAccessKey: process.env.TEST_S3_SECRET_ACCESS_KEY ?? "muro-local-only-secret",
};
