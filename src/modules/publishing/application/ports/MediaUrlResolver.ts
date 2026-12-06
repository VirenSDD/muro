export interface MediaUrlResolver {
  urlsFor(mediaIds: string[]): Promise<Map<string, string>>;
}
