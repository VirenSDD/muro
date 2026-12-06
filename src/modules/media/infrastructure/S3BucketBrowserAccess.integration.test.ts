import { describe, expect, it } from "vitest";
import { integrationEnvironment } from "@/test/integration/environment";
import { allowBrowserAccessFrom } from "./S3BucketBrowserAccess";

const appOrigin = "http://localhost:3000";

describe("S3 bucket browser access", () => {
  it("lets the app origin upload straight from the browser", async () => {
    await allowBrowserAccessFrom(
      {
        endpoint: integrationEnvironment.s3Endpoint,
        region: "auto",
        bucket: integrationEnvironment.s3Bucket,
        accessKeyId: integrationEnvironment.s3AccessKeyId,
        secretAccessKey: integrationEnvironment.s3SecretAccessKey,
      },
      [appOrigin],
    );

    const preflight = await fetch(`${integrationEnvironment.s3Endpoint}/${integrationEnvironment.s3Bucket}/image/any`, {
      method: "OPTIONS",
      headers: {
        Origin: appOrigin,
        "Access-Control-Request-Method": "PUT",
        "Access-Control-Request-Headers": "content-type",
      },
    });

    expect(preflight.ok).toBe(true);
    expect(preflight.headers.get("access-control-allow-origin")).toBe(appOrigin);
  });
});
