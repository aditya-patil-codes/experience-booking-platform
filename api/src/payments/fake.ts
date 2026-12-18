import { randomUUID } from "node:crypto";
import { RazorpayProvider } from "./razorpay";
import type { CreateOrderInput, CreatedOrder } from "./provider";

export const TEST_WEBHOOK_SECRET = "test_webhook_secret";

// Used in tests. Only the network call is faked: the real Razorpay
// signature check and event parsing run, so tests prove that code too.
export class FakeProvider extends RazorpayProvider {
  override readonly name: string = "fake";

  constructor() {
    super("fake_key", "fake_secret", TEST_WEBHOOK_SECRET);
  }

  override async createOrder(_input: CreateOrderInput): Promise<CreatedOrder> {
    return { orderId: `order_fake_${randomUUID()}` };
  }
}