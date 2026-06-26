import { Environment, Paddle } from "@paddle/paddle-node-sdk";

const rawKey = process.env.PADDLE_API_KEY || "";
const paddleApiKey = rawKey.replace(/['"]/g, "").trim();

if (!paddleApiKey) {
  throw new Error("PADDLE_API_KEY environment variable is missing.");
}

const paddleEnvironment = paddleApiKey.startsWith("test_")
  ? Environment.sandbox
  : Environment.production;

export const paddleClient = new Paddle(paddleApiKey, {
  environment: paddleEnvironment,
});
