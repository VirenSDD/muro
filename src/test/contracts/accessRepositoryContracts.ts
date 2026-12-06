import { beforeEach, describe, expect, it } from "vitest";
import { Author, AuthorId } from "@/modules/access/domain/Author";
import type { AuthorRepository } from "@/modules/access/domain/AuthorRepository";
import { EmailAddress } from "@/modules/access/domain/EmailAddress";
import { PasswordHash } from "@/modules/access/domain/PasswordHash";
import { ReaderAccess } from "@/modules/access/domain/ReaderAccess";
import type { ReaderAccessRepository } from "@/modules/access/domain/ReaderAccessRepository";

export const authorRepositoryContract = (createRepository: () => Promise<AuthorRepository>) => {
  describe("AuthorRepository contract", () => {
    let repository: AuthorRepository;

    beforeEach(async () => {
      repository = await createRepository();
    });

    it("finds the author by id and by email once registered", async () => {
      expect(await repository.exists()).toBe(false);
      const author = Author.register(AuthorId.of("author-0001"), EmailAddress.of("author@example.com"), PasswordHash.of("hash-1"));

      await repository.save(author);
      author.changePassword(PasswordHash.of("hash-2"));
      await repository.save(author);

      expect(await repository.exists()).toBe(true);
      expect((await repository.findById(author.id))?.toPrimitives()).toEqual(author.toPrimitives());
      expect((await repository.findByEmail(EmailAddress.of("AUTHOR@example.com")))?.sessionVersion).toBe(2);
      expect(await repository.findByEmail(EmailAddress.of("someone@example.com"))).toBeNull();
    });
  });
};

export const readerAccessRepositoryContract = (createRepository: () => Promise<ReaderAccessRepository>) => {
  describe("ReaderAccessRepository contract", () => {
    let repository: ReaderAccessRepository;

    beforeEach(async () => {
      repository = await createRepository();
    });

    it("keeps a single reader access and its session version", async () => {
      expect(await repository.current()).toBeNull();
      const access = ReaderAccess.protectedBy(PasswordHash.of("hash-1"));
      await repository.save(access);

      access.changePassword(PasswordHash.of("hash-2"));
      await repository.save(access);

      expect((await repository.current())?.toPrimitives()).toEqual({ passwordHash: "hash-2", sessionVersion: 2 });
    });
  });
};
