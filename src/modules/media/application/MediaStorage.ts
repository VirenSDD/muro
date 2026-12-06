export interface UploadTarget {
  url: string;
  method: "PUT";
  headers: Record<string, string>;
}

export interface MediaStorage {
  createUploadTarget(storageKey: string, contentType: string, sizeInBytes: number): Promise<UploadTarget>;
  createDownloadUrl(storageKey: string, contentType: string): Promise<string>;
  contains(storageKey: string): Promise<boolean>;
}
