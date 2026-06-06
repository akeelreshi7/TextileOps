/**
 * Paddle Webhook Handler
 *
 * Receives and processes Paddle billing events:
 * - subscription.created → create/update subscription record
 * - transaction.completed → handle successful payment
 * - transaction.payment_failed → handle failed payment
 * - subscription.canceled → handle cancellation
 * - subscription.updated → handle plan change / renewal
 *
 * Validates webhook signature using PADDLE_WEBHOOK_SECRET.
 */

import { NextRequest, NextResponse } from "next/server";
import { SubscriptionService } from "@/server/services/subscription.service";
import { getPlanFromPriceId } from "@/lib/paddle/config";
import crypto from "crypto";

/**
 * Verify Paddle webhook signature.
 * Uses HMAC SHA-256 with the PADDLE_WEBHOOK_SECRET.
 */
function verifyPaddleSignature(
  rawBody: string,
  signature: string | null,
  secret: string
): boolean {
  if (!signature) return false;

  // Paddle sends signature in format: ts=<timestamp>;h1=<hash>
  const parts = signature.split(";");
  const tsEntry = parts.find((p) => p.startsWith("ts="));
  const h1Entry = parts.find((p) => p.startsWith("h1="));

  if (!tsEntry || !h1Entry) return false;

  const ts = tsEntry.replace("ts=", "");
  const h1 = h1Entry.replace("h1=", "");

  // Construct the signed payload
  const signedPayload = `${ts}:${rawBody}`;
  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(signedPayload)
    .digest("hex");

  return crypto.timingSafeEqual(
    Buffer.from(h1, "hex"),
    Buffer.from(expectedSignature, "hex")
  );
}

export async function POST(request: NextRequest) {
  const webhookSecret = process.env.PADDLE_WEBHOOK_SECRET;

  // Read raw body for signature verification
  const rawBody = await request.text();
  let body: any;

  try {
    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // Verify signature if secret is configured
  if (webhookSecret) {
    const signature = request.headers.get("paddle-signature");
    const isValid = verifyPaddleSignature(rawBody, signature, webhookSecret);
    if (!isValid) {
      console.warn("[Paddle Webhook] Invalid signature");
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }
  }

  const eventType = body.event_type || body.type;
  const data = body.data || body;

  const priceId = data.items?.[0]?.price?.id;
  const planId = priceId ? getPlanFromPriceId(priceId) : undefined;

  console.log(`[Paddle Webhook] Received event: ${eventType}, Extracted Plan: ${planId}`);

  try {
    switch (eventType) {
      case "subscription.created": {
        await SubscriptionService.handleSubscriptionCreated({
          subscriptionId: data.id,
          customerId: data.customer_id,
          status: data.status,
          currentPeriodStart: data.current_billing_period?.starts_at,
          currentPeriodEnd: data.current_billing_period?.ends_at,
          customData: data.custom_data,
          planId,
        });
        console.log(`[Paddle Webhook] Subscription created: ${data.id}`);
        break;
      }

      case "transaction.completed": {
        await SubscriptionService.handlePaymentSucceeded({
          subscriptionId: data.subscription_id || data.subscriptionId,
          customerId: data.customer_id || data.customerId,
          currentPeriodStart: data.billing_period?.starts_at,
          currentPeriodEnd: data.billing_period?.ends_at,
          customData: data.custom_data,
          planId,
        });
        break;
      }

      case "transaction.payment_failed": {
        await SubscriptionService.handlePaymentFailed({
          subscriptionId: data.subscription_id || data.subscriptionId,
        });
        break;
      }

      case "subscription.canceled": {
        await SubscriptionService.handleSubscriptionCanceled({
          subscriptionId: data.id,
          effectiveDate: data.canceled_at || data.scheduled_change?.effective_at,
        });
        break;
      }

      case "subscription.updated": {
        await SubscriptionService.handleSubscriptionUpdated({
          subscriptionId: data.id,
          status: data.status,
          currentPeriodStart: data.current_billing_period?.starts_at,
          currentPeriodEnd: data.current_billing_period?.ends_at,
          customData: data.custom_data,
          planId,
        });
        break;
      }

      default: {
        console.log(`[Paddle Webhook] Unhandled event type: ${eventType}`);
      }
    }

    return NextResponse.json({ success: true, event: eventType });
  } catch (error: any) {
    console.error(`[Paddle Webhook] Error processing ${eventType}:`, error);
    return NextResponse.json(
      { error: "Internal server error", details: error.message },
      { status: 500 }
    );
  }
}
