import { S3Client } from "@aws-sdk/client-s3";

// Configure for DigitalOcean Spaces (S3 compatible)
const s3Client = new S3Client({
  endpoint: process.env.DO_SPACES_ENDPOINT || "https://nyc3.digitaloceanspaces.com", // e.g. https://nyc3.digitaloceanspaces.com
  region: process.env.DO_SPACES_REGION || "nyc3",
  credentials: {
    accessKeyId: process.env.DO_SPACES_KEY || "",
    secretAccessKey: process.env.DO_SPACES_SECRET || "",
  },
});

export default s3Client;
