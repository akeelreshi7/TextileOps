import { S3Client } from "@aws-sdk/client-s3";

/**
 * Cloudflare R2 Client
 * Uses the S3-compatible API — drop-in replacement for legacy DigitalOcean Spaces.
 * Docs: https://developers.cloudflare.com/r2/api/s3/
 */
const r2Client = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || "",
  },
});

export default r2Client;
export const R2_BUCKET = process.env.R2_BUCKET_NAME || "textileops-assets";
export const R2_PUBLIC_URL = process.env.R2_PUBLIC_URL || "";
