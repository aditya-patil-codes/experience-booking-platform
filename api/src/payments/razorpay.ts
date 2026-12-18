import { createHmac, timingSafeEqual } from "node:crypto";
import type { IncomingHttpHeaders } from "node:http";
import { AppError } from "../errors";
import type {
  CreateOrderInput,
  CreatedOrder,
  PaymentEvent,
  PaymentProvider,
} from "./provider";

// The parts of Razorpay's "order.paid" event we read.
type RazorpayWebhook = {
  event: string;
  payload: {
    payment: {
      entity: {
        id: string;
        order_id: string;
        amount: number;
        currency: string;
      };
    };
  };
};

// Compares in constant time, so an attacker cannot guess the signature byte by byte.
function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export class RazorpayProvider implements PaymentProvider {
  readonly name: string = "razorpay";
  readonly publicKey: string;
  private readonly auth: string;
  private readonly webhookSecret: string;

  constructor(keyId: string, keySecret: string, webhookSecret: string) {
    this.publicKey = keyId;
    this.auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    this.webhookSecret = webhookSecret;
  }

  async createOrder({
    amountCents,
    currency,
    receipt,
  }: CreateOrderInput): Promise<CreatedOrder> {
    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${this.auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ amount: amountCents, currency, receipt }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!res.ok) {
      console.error("Razorpay order failed", res.status, await res.text());
      throw new AppError(
        502,
        "Payment provider is unavailable, try again",
        "PAYMENT_PROVIDER_ERROR",
      );
    }

    const order = (await res.json()) as { id: string };
    return { orderId: order.id };
  }

  parseWebhook(rawBody: Buffer, headers: IncomingHttpHeaders): PaymentEvent {
    const signature = headers["x-razorpay-signature"];
    const expected = createHmac("sha256", this.webhookSecret)
      .update(rawBody)
      .digest("hex");

    if (typeof signature !== "string" || !safeEqual(expected, signature)) {
      console.warn("Webhook rejected: invalid signature");
      throw new AppError(400, "Invalid webhook signature", "INVALID_SIGNATURE");
    }

    const body = JSON.parse(rawBody.toString("utf8")) as RazorpayWebhook;
    if (body.event !== "order.paid") return { type: "ignored" };

    const p = body.payload.payment.entity;
    return {
      type: "paid",
      orderId: p.order_id,
      paymentId: p.id,
      amountCents: p.amount,
      currency: p.currency,
    };
  }
}
