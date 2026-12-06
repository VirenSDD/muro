import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { FixedClock } from "@/test/FixedClock";
import { LocalDiskMediaStorage } from "./LocalDiskMediaStorage";

const signedRequestFrom = (url: string) => {
  const parsed = new URL(url, "http://localhost");
  return {
    storageKey: parsed.pathname.replace("/api/local-media/", ""),
    expiresAt: Number(parsed.searchParams.get("expires")),
    signature: parsed.searchParams.get("signature") ?? "",
  };
};

describe("LocalDiskMediaStorage", () => {
  let directory: string;
  let clock: FixedClock;
  let storage: LocalDiskMediaStorage;

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), "muro-media-"));
    clock = new FixedClock();
    storage = new LocalDiskMediaStorage(
      { directory, routePath: "/api/local-media", signingSecret: "a-test-secret-long-enough", linkLifetimeInSeconds: 60 },
      clock,
    );
  });

  afterEach(() => rm(directory, { recursive: true, force: true }));

  it("authorizes only the action, key and time window it signed", async () => {
    const upload = signedRequestFrom((await storage.createUploadTarget("image/media-0001", "image/png")).url);

    expect(storage.authorizes({ ...upload, action: "upload" })).toBe(true);
    expect(storage.authorizes({ ...upload, action: "download" })).toBe(false);
    expect(storage.authorizes({ ...upload, action: "upload", storageKey: "image/media-0002" })).toBe(false);
    clock.advanceByDays(1);
    expect(storage.authorizes({ ...upload, action: "upload" })).toBe(false);
  });

  it("stores bytes on disk and refuses unsafe keys", async () => {
    await storage.write("audio/media-0001", new Uint8Array([1, 2, 3]));

    expect(await storage.contains("audio/media-0001")).toBe(true);
    expect([...(await storage.read("audio/media-0001"))]).toEqual([1, 2, 3]);
    await expect(storage.write("../outside", new Uint8Array([1]))).rejects.toThrow();
    expect(await storage.contains("../outside")).toBe(false);
  });
});
