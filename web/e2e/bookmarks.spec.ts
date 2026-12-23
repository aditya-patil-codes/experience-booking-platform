import { expect, test } from "@playwright/test";
import { arrive, registerAndLogIn, screen } from "./helpers";

test("a customer saves an experience and removes it again", async ({ page }) => {
  await registerAndLogIn(page);
  await page.goto("/experiences?city=Berlin");

  const card = screen(page).locator("ul li").first();
  const title = await card.locator("h2").innerText();
  const heart = card.getByRole("button", { name: `Save ${title}` });
  await expect(heart).toHaveAttribute("aria-pressed", "false");
  await heart.click();
  await expect(heart).toHaveAttribute("aria-pressed", "true");

  // The count in the navbar pops up.
  await expect(page.getByRole("link", { name: /^Saved\s*1$/ })).toBeVisible();

  await page.getByRole("link", { name: /^Saved/ }).click();
  const saved = await arrive(page, /\/saved$/, "Saved");
  await expect(saved.getByRole("heading", { name: title })).toBeVisible();
  await saved.getByRole("button", { name: `Save ${title}` }).click();
  await expect(saved.getByRole("heading", { name: "Nothing saved yet" })).toBeVisible();
});
