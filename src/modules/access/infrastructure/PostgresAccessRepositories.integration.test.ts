import { authorRepositoryContract, readerAccessRepositoryContract } from "@/test/contracts/accessRepositoryContracts";
import { connectToTestDatabase } from "@/test/integration/postgres";
import { PostgresAuthorRepository } from "./PostgresAuthorRepository";
import { PostgresReaderAccessRepository } from "./PostgresReaderAccessRepository";

const { freshDatabase } = connectToTestDatabase();

authorRepositoryContract(async () => new PostgresAuthorRepository(await freshDatabase()));
readerAccessRepositoryContract(async () => new PostgresReaderAccessRepository(await freshDatabase()));
