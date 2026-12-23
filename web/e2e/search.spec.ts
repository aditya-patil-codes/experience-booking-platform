import { expect, test } from "@playwright/test";
import { arrive, screen } from "./helpers";

test("a visitor fixes a typo, filters by city and opens an experience", async ({ page }) => {
  await page.goto("/experiences");
  const main = screen(page);
  await main.getByRole("textbox", { name: "Search" }).fill("kayk berln");

  await expect(main.getByRole("heading", { name: "Did you mean “Kayak Berlin”?" })).toBeVisible();
  await main.getByRole("button", { name: "Search for Kayak Berlin" }).click();
  await expect(main.getByText(/experiences? for “Kayak Berlin”/)).toBeVisible();
  await expect(page).toHaveURL(/q=Kayak\+Berlin/);

  // Back to everything, then only Lisbon.
  await main.getByRole("button", { name: "Clear filters" }).click();
  await main.getByRole("combobox", { name: "City" }).selectOption("Lisbon");
  await expect(main.getByText(/^\d+ experiences in Lisbon$/)).toBeVisible();

  // The old cards fade out for a moment, so pick a card that is really from Lisbon.
  const card = main.locator("ul li").filter({ hasText: "Lisbon," }).first();
  const title = await card.locator("h2").innerText();
  await card.locator("h2").click();
  const detail = await arrive(page, /\/experiences\/[0-9a-f-]+$/, title);
  await expect(detail.getByText("Local time in Lisbon")).toBeVisible();
});
