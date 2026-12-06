import { postRepositoryContract } from "@/test/contracts/postRepositoryContract";
import { InMemoryPostRepository } from "./InMemoryPostRepository";

postRepositoryContract(async () => new InMemoryPostRepository());
