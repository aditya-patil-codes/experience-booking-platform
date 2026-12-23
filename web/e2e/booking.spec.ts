import { expect, test } from "@playwright/test";
import { arrive, bookableExperience, fakeRazorpay, PASSWORD, screen, sendPaidWebhook, uniqueEmail } from "./helpers";

test("a new customer registers, holds a seat, pays and is going", async ({ page, request }) => {
  const experience = await bookableExperience(request);
  await fakeRazorpay(page);

  // Register through the real form, coming from the experience page.
  await page.goto(`/experiences/${experience.id}`);
  await screen(page).getByRole("link", { name: "Log in to book" }).click();
  const login = await arrive(page, /\/login\?next=/, "Welcome back");
  await login.getByRole("link", { name: "Create an account" }).click();
  const form = await arrive(page, /\/register\?next=/, "Create your account");
  await form.getByRole("textbox", { name: "Name" }).fill("Rahul");
  await form.getByRole("textbox", { name: "Email" }).fill(uniqueEmail("rahul"));
  await form.getByRole("textbox", { name: "Password" }).fill(PASSWORD);
  await form.getByRole("button", { name: "Create account" }).click();

  // ?next= brings the new customer back to the experience.
  const detail = await arrive(page, new RegExp(`/experiences/${experience.id}$`), experience.title);
  const booking = detail.getByRole("complementary", { name: "Booking" });
  await booking.getByRole("button", { name: /^Hold 1 seat/ }).click();
  await expect(booking.getByRole("heading", { name: "Your seats are waiting" })).toBeVisible();
  await expect(booking.getByRole("timer")).toContainText(/1[45]:\d\d/);

  // Pay: the stand in window says "paid", and the page must still wait for the server.
  const pay = page.waitForResponse((r) => r.url().includes("/pay") && r.request().method() === "POST");
  await booking.getByRole("button", { name: /^Pay / }).click();
  const { checkout } = await (await pay).json();
  await expect(booking.getByText("Payment received")).toBeVisible();

  // Only the signed webhook confirms the booking, never the browser.
  await sendPaidWebhook(request, checkout);
  await expect(booking.getByRole("heading", { name: "You are going" })).toBeVisible();

  await booking.getByRole("link", { name: "See my bookings" }).click();
  const bookings = await arrive(page, /\/bookings$/, "My bookings");
  await expect(bookings.getByRole("heading", { name: experience.title })).toBeVisible();
  await expect(bookings.getByText("Paid", { exact: true })).toBeVisible();
});
