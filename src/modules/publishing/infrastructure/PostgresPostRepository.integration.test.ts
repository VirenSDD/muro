import { postRepositoryContract } from "@/test/contracts/postRepositoryContract";
import { connectToTestDatabase } from "@/test/integration/postgres";
import { PostgresPostRepository } from "./PostgresPostRepository";

const { freshDatabase } = connectToTestDatabase();

postRepositoryContract(async () => new PostgresPostRepository(await freshDatabase()));
