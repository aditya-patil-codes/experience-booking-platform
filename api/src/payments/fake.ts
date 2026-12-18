import { randomUUID } from "node:crypto";
import type { CreateOrderInput, CreatedOrder, PaymentProvider } from "./provider";

// Used in tests: no network, no keys, instant answers.
export class FakeProvider implements PaymentProvider {
  readonly name = "fake";
  readonly publicKey = "fake_key";

  async createOrder(_input: CreateOrderInput): Promise<CreatedOrder> {
    return { orderId: `order_fake_${randomUUID()}` };
  }
}