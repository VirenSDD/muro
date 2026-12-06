import { mediaAssetRepositoryContract } from "@/test/contracts/mediaAssetRepositoryContract";
import { InMemoryMediaAssetRepository } from "./InMemoryMediaAssetRepository";

mediaAssetRepositoryContract(async () => new InMemoryMediaAssetRepository());
