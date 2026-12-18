import { env } from "../config";
import { FakeProvider } from "./fake";
import { RazorpayProvider } from "./razorpay";
import type { PaymentProvider } from "./provider";

export const paymentProvider: PaymentProvider =
  env.NODE_ENV === "test"
    ? new FakeProvider()
    : new RazorpayProvider(env.RAZORPAY_KEY_ID!, env.RAZORPAY_KEY_SECRET! , env.RAZORPAY_WEBHOOK_SECRET!);