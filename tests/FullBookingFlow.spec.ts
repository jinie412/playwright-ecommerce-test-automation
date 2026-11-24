import { expect, Page, test } from "@playwright/test";

const BASE_URL = "https://eventhub.rahulshettyacademy.com";

async function login(page: Page) {
  const email = "khanhhan@gmail.com";
  const password = "Ha@123456";

  await page.goto(BASE_URL);

  await page.getByPlaceholder("you@email.com").fill(email);
  await page.getByLabel("Password").fill(password);

  await page.locator("#login-btn").click();

  await expect(page.getByRole("link", { name: "Browse Events →" })).toBeVisible(
    {
      timeout: 10_000,
    },
  );
}

function futureDateValue(daysAhead: number): string {
  const currentDate = new Date().getDate();
  const futureDate = new Date();
  futureDate.setDate(currentDate + daysAhead);
  return futureDate.toISOString().slice(0, 16);
}

test("@Webst Client App login", async ({ page }) => {
  const titleEvent = `Test Event ${Date.now()}`;
  const dateEvent = futureDateValue(10);

  await login(page);

  await page.goto(`${BASE_URL}/admin/events`);
  await page.locator("#event-title-input").fill(titleEvent);
  await page
    .locator("#admin-event-form textarea")
    .fill("BTS Concert Tour 2026");
  await page.getByLabel("Category").selectOption("Concert");
  await page.getByLabel("City").fill("HCM");
  await page.getByLabel("Venue").fill("Saigon Arena");
  await page.getByLabel("Event Date & Time").fill(dateEvent);
  await page.getByLabel("Price ($)").fill("100");
  await page.getByLabel("Total Seats").fill("50");

  await page.locator("#add-event-btn").click();
  await expect(page.getByText("Event created!")).toBeVisible({
    timeout: 10_000,
  });

  await page.goto(`${BASE_URL}/events`);
  const eventCards = page.locator("#event-card");
  await expect(eventCards.nth(0)).toBeVisible();

  const selectedEventCard = eventCards.filter({
    hasText: titleEvent,
  });

  await expect(selectedEventCard).toBeVisible({ timeout: 5_000 });

  const seatLocator = await selectedEventCard.getByText("seats").innerText();
  const seatsBeforeBooking = Number(seatLocator?.split(" ")[0]);

  await selectedEventCard.locator("#book-now-btn").click();

  await expect(page.locator("#ticket-count")).toHaveText("1");

  await page.getByLabel("Full Name").fill("Pham Van B");
  await page.locator("#customer-email").fill("phamvanb@gmail.com");
  await page.getByPlaceholder("+91 98765 43210").fill("+84 1234567890");

  await page.locator(".confirm-booking-btn").click();

  await expect(page.locator(".booking-ref")).toBeVisible();

  const bookingRef = await page.locator(".booking-ref").innerText();

  await page.getByRole("button", { name: "View My Bookings" }).click();

  await expect(page).toHaveURL(`${BASE_URL}/bookings`);

  const bookingCards = page.locator("#booking-card");

  await expect(bookingCards.nth(0)).toBeVisible();

  const selectedBookingCard = bookingCards.filter({
    has: page.locator(".booking-ref", { hasText: bookingRef }),
  });

  await expect(selectedBookingCard).toBeVisible();
  await expect(selectedBookingCard).toContainText(titleEvent);

  await page.goto(`${BASE_URL}/events`);

  await expect(page.locator("#event-card").nth(0)).toBeVisible();

  const selectedEventCardAfterBooking = page
    .locator("#event-card")
    .filter({ hasText: titleEvent });
  await expect(selectedEventCardAfterBooking).toBeVisible();

  const seatLocatorAfterBooking = await selectedEventCardAfterBooking
    .getByText("seats")
    .innerText();
  const seatsAfterBooking = Number(seatLocatorAfterBooking?.split(" ")[0]);

  expect(seatsAfterBooking).toBe(seatsBeforeBooking - 1);
});
