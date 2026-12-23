import { expect, test } from "@playwright/test";
import { arrive, registerAndLogIn, screen } from "./helpers";

// A date about a month ahead, as the "datetime-local" field wants it: 2027-01-22T10:00
function inAMonth() {
  const d = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const two = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}T10:00`;
}

test("a host lists an experience with a photo and a date", async ({ page }) => {
  await registerAndLogIn(page, "HOST", "Priya");
  await page.goto("/host");
  await expect(screen(page).getByRole("heading", { name: "List your first experience" })).toBeVisible();
  await screen(page).getByRole("link", { name: "Create an experience" }).click();
  const form = await arrive(page, /\/host\/new$/, "Create an experience");

  const title = `Sunset Sketching Walk ${Date.now()}`;
  await form.getByRole("textbox", { name: "Title" }).fill(title);
  await form.getByRole("textbox", { name: "Description" }).fill("We draw the old town while the sun goes down.");
  await form.getByRole("combobox", { name: "City" }).fill("Lisbon");
  await form.getByRole("textbox", { name: "Price per seat" }).fill("35");
  await form.getByRole("combobox", { name: "Time zone" }).selectOption("Europe/Lisbon");
  await form.locator('input[type="file"]').setInputFiles("public/photos/pottery.jpg");

  // The live preview shows the card as customers will see it.
  const preview = form.getByRole("complementary", { name: "Preview" });
  await expect(preview.getByText(title)).toBeVisible();
  await expect(preview.getByText("€35.00 per seat")).toBeVisible();

  await form.getByRole("button", { name: "Create experience" }).click();
  const manage = await arrive(page, /\/host\/experiences\/[0-9a-f-]+$/, title);

  await manage.getByLabel("Date and start time").fill(inAMonth());
  await manage.getByRole("spinbutton", { name: "Seats" }).fill("6");
  await manage.getByRole("button", { name: "Add date" }).click();
  await expect(manage.getByText("0 of 6 seats taken")).toBeVisible();

  // The public page shows the uploaded photo, served by our own API.
  await manage.getByRole("link", { name: "See public page" }).click();
  const published = await arrive(page, /\/experiences\/[0-9a-f-]+$/, title);
  await expect(published.locator('img[src*="/api/images/"]').first()).toBeVisible();
  // The date shows in Lisbon time, the zone the host chose.
  await expect(published.getByRole("radio", { name: /10:00/ })).toBeChecked();
});
