/**
 * Re-export from the canonical server-side R2 module.
 *
 * WARNING: This module uses server-only secrets.
 * Never import in client components or pages — only in API routes,
 * server actions, and server components.
 */
export { r2Client, BUCKET } from "@/server/storage/r2";
