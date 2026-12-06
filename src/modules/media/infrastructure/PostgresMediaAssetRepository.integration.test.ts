import { mediaAssetRepositoryContract } from "@/test/contracts/mediaAssetRepositoryContract";
import { connectToTestDatabase } from "@/test/integration/postgres";
import { PostgresMediaAssetRepository } from "./PostgresMediaAssetRepository";

const { freshDatabase } = connectToTestDatabase();

mediaAssetRepositoryContract(async () => new PostgresMediaAssetRepository(await freshDatabase()));
