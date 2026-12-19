import type { IncomingHttpHeaders } from "node:http";

export type CreateOrderInput = {
  amountCents: number; // smallest unit: cents, or paise for INR
  currency: string;
  receipt: string; // our own reference, the booking id
};

export type CreatedOrder = { orderId: string };

export interface PaymentProvider {
  readonly name: string;
  readonly publicKey: string; // safe to send to the browser
  createOrder(input: CreateOrderInput): Promise<CreatedOrder>;
  // Throws if the signature is wrong. Never trust an unsigned webhook.
  parseWebhook(rawBody: Buffer, headers: IncomingHttpHeaders): PaymentEvent;
  // Asks the provider directly whether an order was paid. Used when a webhook may be lost.
  fetchPaidEvent(orderId: string): Promise<PaymentEvent>;
}

// What our app cares about, whichever company sent it.
export type PaymentEvent =
  | {
      type: "paid";
      orderId: string;
      paymentId: string;
      amountCents: number;
      currency: string;
    }
  | { type: "ignored" };
