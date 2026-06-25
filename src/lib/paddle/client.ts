import { Environment, Paddle } from "@paddle/paddle-node-sdk";

const rawKey = process.env.PADDLE_API_KEY || "";
const paddleApiKey = rawKey.replace(/['"]/g, "").trim();

if (!paddleApiKey) {
  throw new Error("PADDLE_API_KEY environment variable is missing.");
}

const isSandbox = paddleApiKey.startsWith("pdl_sdbx_") || paddleApiKey.startsWith("test_");

export const paddleClient = new Paddle(paddleApiKey, {
  environment: isSandbox ? Environment.sandbox : Environment.production,
});
