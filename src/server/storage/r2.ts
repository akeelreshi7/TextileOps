import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

/**
 * Cloudflare R2 — Server-side storage operations
 * Uses signed URLs for secure client-side uploads/downloads.
 */
const r2Client = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || "",
  },
});

const BUCKET = process.env.R2_BUCKET_NAME || "textileops-assets";

/**
 * Generate a signed URL for client-side file upload to R2.
 * @param key     - Object key (path) in the bucket, e.g. "uploads/company123/file.pdf"
 * @param contentType - MIME type of the file
 * @param expiresIn   - URL validity in seconds (default 1 hour)
 */
export async function getUploadUrl(
  key: string,
  contentType: string,
  expiresIn = 3600
) {
  const command = new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    ContentType: contentType,
  });
  return getSignedUrl(r2Client, command, { expiresIn });
}

/**
 * Generate a signed URL for downloading a file from R2.
 * @param key       - Object key (path) in the bucket
 * @param expiresIn - URL validity in seconds (default 1 hour)
 */
export async function getDownloadUrl(key: string, expiresIn = 3600) {
  const command = new GetObjectCommand({
    Bucket: BUCKET,
    Key: key,
  });
  return getSignedUrl(r2Client, command, { expiresIn });
}

/**
 * Delete an object from R2.
 * @param key - Object key (path) in the bucket
 */
export async function deleteObject(key: string) {
  const command = new DeleteObjectCommand({
    Bucket: BUCKET,
    Key: key,
  });
  return r2Client.send(command);
}

export { r2Client, BUCKET };
