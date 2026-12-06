import { authorRepositoryContract, readerAccessRepositoryContract } from "@/test/contracts/accessRepositoryContracts";
import { InMemoryAuthorRepository } from "./InMemoryAuthorRepository";
import { InMemoryReaderAccessRepository } from "./InMemoryReaderAccessRepository";

authorRepositoryContract(async () => new InMemoryAuthorRepository());
readerAccessRepositoryContract(async () => new InMemoryReaderAccessRepository());
