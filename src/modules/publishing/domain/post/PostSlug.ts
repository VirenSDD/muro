import { DomainError } from "@/modules/shared/domain/DomainError";
import type { PostTitle } from "./PostTitle";

export class InvalidPostSlugError extends DomainError {
  readonly code = "invalid_post_slug";

  constructor(value: string) {
    super(`"${value}" is not a valid post slug`);
  }
}

export class PostSlug {
  private static readonly validFormat = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

  private constructor(readonly value: string) {}

  static isValid(value: string): boolean {
    return PostSlug.validFormat.test(value);
  }

  static of(value: string): PostSlug {
    if (!PostSlug.isValid(value)) {
      throw new InvalidPostSlugError(value);
    }
    return new PostSlug(value);
  }

  static fromTitle(title: PostTitle): PostSlug {
    const slug = title.value
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return PostSlug.of(slug.length > 0 ? slug : "entrada");
  }

  withSuffix(suffix: number): PostSlug {
    return PostSlug.of(`${this.value}-${suffix}`);
  }

  equals(other: PostSlug): boolean {
    return this.value === other.value;
  }
}
