import { randomUUID } from "node:crypto";
import { RazorpayProvider } from "./razorpay";
import type { CreateOrderInput, CreatedOrder, PaymentEvent } from "./provider";

export const TEST_WEBHOOK_SECRET = "test_webhook_secret";

// Used in tests. Only the network calls are faked: the real Razorpay
// signature check and event parsing run, so tests prove that code too.
export class FakeProvider extends RazorpayProvider {
  override readonly name: string = "fake";
  private readonly paidOrders = new Map<string, PaymentEvent>();

  constructor() {
    super("fake_key", "fake_secret", TEST_WEBHOOK_SECRET);
  }

  override async createOrder(_input: CreateOrderInput): Promise<CreatedOrder> {
    return { orderId: `order_fake_${randomUUID()}` };
  }

  // Tests call this to pretend the customer paid but the webhook never arrived.
  markPaid(orderId: string, amountCents: number, currency = "EUR") {
    this.paidOrders.set(orderId, {
      type: "paid",
      orderId,
      paymentId: `pay_fake_${randomUUID()}`,
      amountCents,
      currency,
    });
  }

  override async fetchPaidEvent(orderId: string): Promise<PaymentEvent> {
    return this.paidOrders.get(orderId) ?? { type: "ignored" };
  }
}
