import { AppError } from "../errors";
import type { CreateOrderInput, CreatedOrder, PaymentProvider } from "./provider";

export class RazorpayProvider implements PaymentProvider {
  readonly name = "razorpay";
  readonly publicKey: string;
  private readonly auth: string;

  constructor(keyId: string, keySecret: string) {
    this.publicKey = keyId;
    this.auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  }

  async createOrder({ amountCents, currency, receipt }: CreateOrderInput): Promise<CreatedOrder> {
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
      throw new AppError(502, "Payment provider is unavailable, try again", "PAYMENT_PROVIDER_ERROR");
    }

    const order = (await res.json()) as { id: string };
    return { orderId: order.id };
  }
}