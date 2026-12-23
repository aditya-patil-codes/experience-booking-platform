import { createHmac } from "node:crypto";
import type { APIRequestContext, Locator, Page } from "@playwright/test";
import { API_URL } from "../playwright.config";

export const PASSWORD = "password123";

// Next.js keeps the pages you visited before in memory, hidden. Tests must only look at the
// page that is on screen, or they may find a field or button on a hidden page.
export const screen = (page: Page): Locator => page.locator("main").filter({ visible: true });

// After a click that opens another page, wait until that page has replaced the old one.
// Until then the old page is still on screen, with buttons that may have the same names.
export async function arrive(page: Page, path: RegExp, heading: string | RegExp) {
  await page.waitForURL(path);
  await screen(page).getByRole("heading", { level: 1, name: heading }).waitFor();
  return screen(page);
}

// A new email every time, so tests never collide with an account from an earlier run.
export const uniqueEmail = (name: string) => `${name}-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;

export async function registerAndLogIn(page: Page, role: "CUSTOMER" | "HOST" = "CUSTOMER", name = "Rahul") {
  const email = uniqueEmail(name.toLowerCase());
  const res = await page.request.post("/api/auth/register", { data: { name, email, password: PASSWORD, role } });
  if (!res.ok()) throw new Error(`register failed: ${res.status()}`);
  await page.request.post("/api/auth/login", { data: { email, password: PASSWORD } });
  return email;
}

export async function logIn(page: Page, email: string) {
  const res = await page.request.post("/api/auth/login", { data: { email, password: PASSWORD } });
  if (!res.ok()) throw new Error(`login failed: ${res.status()}`);
}

// The first sample experience that has a date with free seats.
export async function bookableExperience(request: APIRequestContext) {
  const list = await (await request.get(`${API_URL}/experiences?city=Lisbon&limit=10`)).json();
  for (const item of list.items as { id: string }[]) {
    const { experience } = await (await request.get(`${API_URL}/experiences/${item.id}`)).json();
    if (experience.slots.some((s: { seatsLeft: number }) => s.seatsLeft > 0)) return experience as { id: string; title: string };
  }
  throw new Error("no bookable sample experience");
}

// Razorpay's window cannot run in a test, so we put a tiny stand in on the page before it loads.
// It behaves like a customer who pays at once: it calls the success handler.
export async function fakeRazorpay(page: Page) {
  await page.addInitScript(() => {
    type Options = { handler: (r: { razorpay_payment_id: string }) => void };
    (window as unknown as { Razorpay: unknown }).Razorpay = class {
      constructor(private options: Options) {}
      on() {}
      open() {
        setTimeout(() => this.options.handler({ razorpay_payment_id: "pay_e2e" }), 200);
      }
    };
  });
}

// What Razorpay would send our server after a payment, signed with the test webhook secret.
export async function sendPaidWebhook(request: APIRequestContext, order: { orderId: string; amountCents: number; currency: string }) {
  const body = JSON.stringify({
    event: "order.paid",
    payload: { payment: { entity: { id: `pay_e2e_${Date.now()}`, order_id: order.orderId, amount: order.amountCents, currency: order.currency } } },
  });
  const signature = createHmac("sha256", "test_webhook_secret").update(body).digest("hex");
  const res = await request.post(`${API_URL}/webhooks/payments`, {
    headers: { "content-type": "application/json", "x-razorpay-signature": signature },
    data: body,
  });
  if (!res.ok()) throw new Error(`webhook failed: ${res.status()}`);
}
