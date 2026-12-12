export interface MediaBucketObject {
  size: number;
  etag?: string;
  httpEtag?: string;
  body: ReadableStream<Uint8Array>;
}

export interface MediaBucket {
  head(key: string): Promise<{ size: number; etag?: string; httpEtag?: string } | null>;
  get(key: string, options?: { range?: { offset?: number; length?: number } }): Promise<MediaBucketObject | null>;
  put(key: string, value: ArrayBuffer | ArrayBufferView | ReadableStream<Uint8Array>, options?: { httpMetadata?: { contentType?: string; cacheControl?: string } }): Promise<unknown>;
  delete(key: string): Promise<void>;
}

export interface WorkerDatabaseBinding {
  connectionString: string;
  host?: string;
  port?: number;
  user?: string;
  password?: string;
  database?: string;
}

// Node development and maintenance scripts connect through DATABASE_URL.
export function workerDatabaseBinding(): WorkerDatabaseBinding | undefined {
  return undefined;
}

export function workerMediaBucket(): MediaBucket | undefined {
  return undefined;
}
