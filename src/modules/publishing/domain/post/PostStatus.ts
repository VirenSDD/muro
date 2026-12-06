export type PostStatusValue = "draft" | "published";

export class PostStatus {
  static readonly draft = new PostStatus("draft");
  static readonly published = new PostStatus("published");

  private constructor(readonly value: PostStatusValue) {}

  static from(value: PostStatusValue): PostStatus {
    return value === "published" ? PostStatus.published : PostStatus.draft;
  }

  isPublished(): boolean {
    return this === PostStatus.published;
  }
}
