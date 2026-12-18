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
}