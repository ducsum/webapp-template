export interface StoredFile { id: string; name: string; contentType: string; size: number; storageKey: string }
export interface FileStorage { put(input: { name: string; contentType: string; bytes: Uint8Array }): Promise<StoredFile>; getUrl(fileId: string): Promise<string> }
