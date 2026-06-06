import { Environment, Paddle } from "@paddle/paddle-node-sdk";

const isProduction = process.env.PADDLE_ENV === "production";

const paddleApiKey = (process.env.PADDLE_API_KEY || "dummy_key").trim();

export const paddleClient = new Paddle(paddleApiKey, {
  environment: isProduction ? Environment.production : Environment.sandbox,
});
