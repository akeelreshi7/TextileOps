import { Environment, Paddle } from "@paddle/paddle-node-sdk";

const isProduction = process.env.PADDLE_ENV === "production";

const paddleApiKey = process.env.PADDLE_API_KEY;

if (!paddleApiKey) {
  throw new Error("PADDLE_API_KEY environment variable is missing.");
}

export const paddleClient = new Paddle(paddleApiKey.trim(), {
  environment: isProduction ? Environment.production : Environment.sandbox,
});
