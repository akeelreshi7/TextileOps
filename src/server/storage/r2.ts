import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  CopyObjectCommand,
  HeadObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// ─── Environment validation ─────────────────────────────────────
const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID;
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID;
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY;

if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) {
  console.warn(
    "[R2] Missing R2 environment variables. Storage operations will fail. " +
    "Set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY."
  );
}

// ─── S3-compatible Cloudflare R2 client ─────────────────────────
export const r2Client = new S3Client({
  region: "auto",
  endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: R2_ACCESS_KEY_ID || "",
    secretAccessKey: R2_SECRET_ACCESS_KEY || "",
  },
});

export const BUCKET = process.env.R2_BUCKET_NAME || "textileops-assets";

// ─── Structured error class ────────────────────────────────────
export class R2StorageError extends Error {
  public readonly code: string;
  public readonly key: string;

  constructor(message: string, code: string, key: string) {
    super(message);
    this.name = "R2StorageError";
    this.code = code;
    this.key = key;
  }
}

// ─── Upload file (server-side) ──────────────────────────────────
/**
 * Upload a file buffer directly to R2 from the server.
 * Use this for system-generated files (PDF exports, reports, etc.).
 * For user uploads, prefer `getSignedUploadUrl()` for direct-to-R2 presigned flow.
 */
export async function uploadFile(
  key: string,
  body: Buffer | Uint8Array,
  contentType: string
): Promise<void> {
  if (!key) throw new R2StorageError("R2 key cannot be empty", "INVALID_KEY", key);

  try {
    const command = new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
    });
    await r2Client.send(command);
  } catch (error: any) {
    throw new R2StorageError(
      `Failed to upload file to R2: ${error.message}`,
      "UPLOAD_FAILED",
      key
    );
  }
}

// ─── Generate presigned upload URL (client-direct) ──────────────
/**
 * Generate a presigned URL for client-side direct upload to R2.
 * The client uploads the file directly — no server bandwidth consumed.
 *
 * @param key         - Object key (UUID-based path), e.g. "documents/company123/uuid.pdf"
 * @param contentType - MIME type the client will upload
 * @param maxSizeBytes - Maximum allowed file size (used for Content-Length constraint)
 * @param expiresIn   - URL validity in seconds (default 30 minutes)
 */
export async function getSignedUploadUrl(
  key: string,
  contentType: string,
  expiresIn = 1800
): Promise<string> {
  if (!key) throw new R2StorageError("R2 key cannot be empty", "INVALID_KEY", key);

  try {
    const command = new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      ContentType: contentType,
    });
    return await getSignedUrl(r2Client, command, { expiresIn });
  } catch (error: any) {
    throw new R2StorageError(
      `Failed to generate upload URL: ${error.message}`,
      "SIGNED_URL_FAILED",
      key
    );
  }
}

// ─── Generate presigned download URL ────────────────────────────
/**
 * Generate a temporary signed URL for file download.
 * Default expiry: 15 minutes. Never expose permanent R2 URLs.
 *
 * @param key       - Object key in the bucket
 * @param expiresIn - URL validity in seconds (default 900 = 15 minutes)
 */
export async function getSignedDownloadUrl(
  key: string,
  expiresIn = 900
): Promise<string> {
  if (!key) throw new R2StorageError("R2 key cannot be empty", "INVALID_KEY", key);

  try {
    const command = new GetObjectCommand({
      Bucket: BUCKET,
      Key: key,
    });
    return await getSignedUrl(r2Client, command, { expiresIn });
  } catch (error: any) {
    throw new R2StorageError(
      `Failed to generate download URL: ${error.message}`,
      "DOWNLOAD_URL_FAILED",
      key
    );
  }
}

/**
 * Generate a presigned URL for GETting an object by key directly.
 * This is useful for streaming images directly into <img> tags via proxy.
 *
 * @param key - The exact R2 key.
 * @param expiresIn - Optional expiry time in seconds.
 * @returns The presigned download URL string.
 */
export async function getSignedDownloadUrlByKey(
  key: string,
  expiresIn: number = 3600
): Promise<string> {
  if (!key) throw new R2StorageError("R2 key cannot be empty", "INVALID_KEY", key);

  try {
    const command = new GetObjectCommand({
      Bucket: BUCKET,
      Key: key,
    });
    return await getSignedUrl(r2Client, command, { expiresIn });
  } catch (error: any) {
    throw new R2StorageError(
      `Failed to generate download URL by key: ${error.message}`,
      "DOWNLOAD_URL_FAILED",
      key
    );
  }
}

// ─── Delete file ────────────────────────────────────────────────
/**
 * Permanently delete an object from R2.
 * Called by the cron cleanup job after 7-day retention expires.
 */
export async function deleteFile(key: string): Promise<void> {
  if (!key) throw new R2StorageError("R2 key cannot be empty", "INVALID_KEY", key);

  try {
    const command = new DeleteObjectCommand({
      Bucket: BUCKET,
      Key: key,
    });
    await r2Client.send(command);
  } catch (error: any) {
    throw new R2StorageError(
      `Failed to delete file from R2: ${error.message}`,
      "DELETE_FAILED",
      key
    );
  }
}

// ─── Move file (copy + delete) ──────────────────────────────────
/**
 * Move a file from one key to another within the same bucket.
 * Implemented as copy-then-delete for atomic-ish move semantics.
 */
export async function moveFile(
  sourceKey: string,
  destKey: string
): Promise<void> {
  if (!sourceKey) throw new R2StorageError("Source key cannot be empty", "INVALID_KEY", sourceKey);
  if (!destKey) throw new R2StorageError("Destination key cannot be empty", "INVALID_KEY", destKey);

  try {
    // Copy to new location
    const copyCommand = new CopyObjectCommand({
      Bucket: BUCKET,
      CopySource: `${BUCKET}/${sourceKey}`,
      Key: destKey,
    });
    await r2Client.send(copyCommand);

    // Delete original
    const deleteCommand = new DeleteObjectCommand({
      Bucket: BUCKET,
      Key: sourceKey,
    });
    await r2Client.send(deleteCommand);
  } catch (error: any) {
    throw new R2StorageError(
      `Failed to move file from ${sourceKey} to ${destKey}: ${error.message}`,
      "MOVE_FAILED",
      sourceKey
    );
  }
}

// ─── Check if file exists ───────────────────────────────────────
/**
 * Check whether an object exists in R2 using HEAD request.
 * Returns true if exists, false otherwise.
 */
export async function fileExists(key: string): Promise<boolean> {
  if (!key) return false;

  try {
    const command = new HeadObjectCommand({
      Bucket: BUCKET,
      Key: key,
    });
    await r2Client.send(command);
    return true;
  } catch (error: any) {
    // NoSuchKey / NotFound → file doesn't exist
    if (error.name === "NotFound" || error.$metadata?.httpStatusCode === 404) {
      return false;
    }
    throw new R2StorageError(
      `Failed to check file existence: ${error.message}`,
      "HEAD_FAILED",
      key
    );
  }
}
