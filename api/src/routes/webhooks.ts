import express, { Router } from "express";
import { paymentProvider } from "../payments";
import { handlePaymentEvent } from "../services/payments";

export const webhooksRouter = Router();

// Called by the payment provider, not by a browser: no login cookie, the signature is the proof.
webhooksRouter.post("/payments", express.raw({ type: "application/json" }), async (req, res) => {
  const event = paymentProvider.parseWebhook(req.body as Buffer, req.headers);
  await handlePaymentEvent(event);
  res.json({ received: true });
});