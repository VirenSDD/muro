import { describe, expect, it } from "vitest";
import { FakeMediaStorage } from "@/test/FakeMediaStorage";
import { FixedClock } from "@/test/FixedClock";
import { SequentialIdentifierGenerator } from "@/test/SequentialIdentifierGenerator";
import { StorageAllowance, StorageAllowanceExceededError } from "../domain/StorageAllowance";
import { InMemoryMediaAssetRepository } from "../infrastructure/InMemoryMediaAssetRepository";
import { ConfirmMediaUpload } from "./ConfirmMediaUpload";
import { MeasureStorageUsage } from "./MeasureStorageUsage";
import { RequestMediaUpload } from "./RequestMediaUpload";

const buildMedia = (allowanceInGigabytes: number) => {
  const assets = new InMemoryMediaAssetRepository();
  const storage = new FakeMediaStorage();
  const allowance = StorageAllowance.ofGigabytes(allowanceInGigabytes);
  const requestMediaUpload = new RequestMediaUpload(
    assets,
    storage,
    allowance,
    new SequentialIdentifierGenerator(),
    new FixedClock(),
  );
  const confirmMediaUpload = new ConfirmMediaUpload(assets, storage);
  const upload = async (contentType: string, sizeInBytes: number) => {
    const ticket = await requestMediaUpload.execute({
      contentType,
      sizeInBytes,
    });
    storage.receive(new URL(ticket.upload.url).pathname.slice(1));
    await confirmMediaUpload.execute({ mediaId: ticket.mediaId });
  };
  return {
    upload,
    requestMediaUpload,
    measureStorageUsage: new MeasureStorageUsage(assets, allowance),
  };
};

describe("storage usage", () => {
  it("starts empty and reports the limits of every kind of file", async () => {
    const usage = await buildMedia(10).measureStorageUsage.execute();

    expect(usage).toMatchObject({
      usedBytes: 0,
      allowanceBytes: 10_000_000_000,
      remainingBytes: 10_000_000_000,
      fileCount: 0,
      pressure: "comfortable",
    });
    expect(usage.kinds.map((kind) => [kind.kind, kind.largestFileAllowedInBytes])).toEqual([
      ["image", 25_000_000],
      ["video", 300_000_000],
      ["audio", 50_000_000],
    ]);
  });

  it("counts the uploaded files of each kind against the allowance", async () => {
    const media = buildMedia(1);
    await media.upload("image/jpeg", 20_000_000);
    await media.upload("image/png", 5_000_000);
    await media.upload("video/mp4", 200_000_000);

    const usage = await media.measureStorageUsage.execute();

    expect(usage).toMatchObject({
      usedBytes: 225_000_000,
      remainingBytes: 775_000_000,
      usedFraction: 0.225,
      fileCount: 3,
    });
    expect(usage.kinds).toEqual([
      {
        kind: "image",
        fileCount: 2,
        usedBytes: 25_000_000,
        shareOfAllowance: 0.025,
        largestFileAllowedInBytes: 25_000_000,
      },
      {
        kind: "video",
        fileCount: 1,
        usedBytes: 200_000_000,
        shareOfAllowance: 0.2,
        largestFileAllowedInBytes: 300_000_000,
      },
      {
        kind: "audio",
        fileCount: 0,
        usedBytes: 0,
        shareOfAllowance: 0,
        largestFileAllowedInBytes: 50_000_000,
      },
    ]);
  });

  it("warns when the space is getting tight and when it is full", async () => {
    const media = buildMedia(0.5);
    await media.upload("video/mp4", 300_000_000);
    await media.upload("video/mp4", 100_000_000);
    expect((await media.measureStorageUsage.execute()).pressure).toBe("tight");

    await media.upload("video/mp4", 100_000_000);
    expect((await media.measureStorageUsage.execute()).pressure).toBe("full");
  });

  it("refuses an upload that does not fit in the remaining space", async () => {
    const media = buildMedia(0.3);
    await media.upload("video/mp4", 290_000_000);

    await expect(
      media.requestMediaUpload.execute({
        contentType: "image/jpeg",
        sizeInBytes: 20_000_000,
      }),
    ).rejects.toThrow(StorageAllowanceExceededError);
    await expect(
      media.requestMediaUpload.execute({
        contentType: "image/jpeg",
        sizeInBytes: 10_000_000,
      }),
    ).resolves.toBeDefined();
  });
});
