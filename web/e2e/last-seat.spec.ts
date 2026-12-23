import { expect, test } from "@playwright/test";
import { API_URL } from "../playwright.config";
import { PASSWORD, screen, uniqueEmail } from "./helpers";

test("two customers click Hold on the last seat at the same moment, and only one gets it", async ({ browser, request }) => {
  // A host offers a date with exactly one seat.
  const host = { name: "Priya", email: uniqueEmail("host"), password: PASSWORD, role: "HOST" };
  await request.post(`${API_URL}/auth/register`, { data: host });
  await request.post(`${API_URL}/auth/login`, { data: host });
  const { experience } = await (
    await request.post(`${API_URL}/experiences`, {
      data: { title: `Last Seat Food Walk ${Date.now()}`, description: "Only one seat on this date.", city: "Lisbon", priceCents: 4000, durationMinutes: 120 },
    })
  ).json();
  await request.post(`${API_URL}/experiences/${experience.id}/slots`, {
    data: { startsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), capacity: 1 },
  });

  // Two customers in two separate browsers, both on the page, both ready to click.
  const pages = await Promise.all(
    ["Anna", "Ben"].map(async (name) => {
      const context = await browser.newContext();
      const page = await context.newPage();
      const data = { name, email: uniqueEmail(name.toLowerCase()), password: PASSWORD, role: "CUSTOMER" };
      await page.request.post("/api/auth/register", { data });
      await page.request.post("/api/auth/login", { data });
      await page.goto(`/experiences/${experience.id}`);
      const button = screen(page).getByRole("complementary", { name: "Booking" }).getByRole("button", { name: /^Hold 1 seat/ });
      await expect(button).toBeEnabled();
      return { page, button };
    }),
  );

  await Promise.all(pages.map(({ button }) => button.click()));

  // Wait until both pages show their answer, then count the winners.
  const won = await Promise.all(
    pages.map(async ({ page }) => {
      const win = screen(page).getByRole("heading", { name: "Your seats are waiting" });
      const lose = screen(page).getByText(/Someone was faster/);
      await expect(win.or(lose)).toBeVisible();
      return win.isVisible();
    }),
  );
  expect(won.filter(Boolean)).toHaveLength(1);
});
