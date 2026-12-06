import { DomainError } from "@/modules/shared/domain/DomainError";

export class InvalidPostTitleError extends DomainError {
  readonly code = "invalid_post_title";

  constructor() {
    super(`A post title must have between 1 and ${PostTitle.maximumLength} characters`);
  }
}

export class PostTitle {
  static readonly maximumLength = 140;

  private constructor(readonly value: string) {}

  static of(rawTitle: string): PostTitle {
    const title = rawTitle.trim().replace(/\s+/g, " ");
    if (title.length === 0 || title.length > PostTitle.maximumLength) {
      throw new InvalidPostTitleError();
    }
    return new PostTitle(title);
  }
}
