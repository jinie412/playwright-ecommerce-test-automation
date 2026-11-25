import { expect, Page, test } from "@playwright/test";

const BASE_URL = "https://eventhub.rahulshettyacademy.com";
const email = "khanhhan@gmail.com";
const password = "Ha@123456";

async function loginAndGoToBooking(page: Page) {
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

test("Single ticket booking is eligible for refund", async ({ page }) => {
  //Step 1 - Login
  await loginAndGoToBooking(page);

  // Step 2 - Book first event
  await page.goto(`${BASE_URL}/events`);
  const eventCards = page.locator("#event-card");
  await expect(eventCards.nth(0)).toBeVisible();

  await eventCards.first().getByTestId("book-now-btn").click();

  await page.getByLabel("Full Name").fill("Pham Van B");
  await page.getByLabel("Email").fill("pvb@gmail.com");
  await page.getByLabel("Phone").fill("0123456789");

  await page.locator(".confirm-booking-btn").click();

  // Step 3 - Naviage to booking detail
  await page.getByRole("button", { name: "View My Bookings" }).click();

  await expect(page).toHaveURL(`${BASE_URL}/bookings`);

  const myBookingsTable = page.locator("#booking-card");

  await expect(myBookingsTable.first()).toBeVisible();

  await myBookingsTable
    .first()
    .getByRole("button", { name: "View Details" })
    .click();

  await expect(page.getByText("Booking Information")).toBeVisible();

  // Step 4 - Validate booking ref
  const bookingRef = await page.locator("nav span.font-mono").innerText();
  const checkedEventTitle = await page.locator("h1").innerText();

  expect(bookingRef[0]).toBe(checkedEventTitle[0]);

  // Step 5 - Check refund eligibility
  await page.getByTestId("check-refund-btn").click();
  await expect(page.locator("#refund-spinner")).toBeVisible();

  await expect(page.locator("refund-spinner")).toBeHidden({ timeout: 6_000 });

  const refundEligibility = page.locator("#refund-result");

  // Step 6 - Validate result
  await expect(refundEligibility).toBeVisible();
  await expect(refundEligibility).toContainText("Eligible for refund");

  await expect(refundEligibility).toContainText(
    "Single-ticket bookings qualify for a full refund",
  );
});

test("Group ticket booking is NOT eligible for refund", async ({ page }) => {
  // Step 1 - Login
  await loginAndGoToBooking(page);

  // Step 2 - Book first event
  await page.goto(`${BASE_URL}/events`);
  const eventCards = page.locator("#event-card");
  await expect(eventCards.nth(0)).toBeVisible();

  await eventCards.first().getByTestId("book-now-btn").click();

  await page.getByRole("button", { name: "+" }).click();
  await page.getByRole("button", { name: "+" }).click();

  await page.getByLabel("Full Name").fill("Pham Van B");
  await page.getByLabel("Email").fill("pvb@gmail.com");
  await page.getByLabel("Phone").fill("0123456789");

  await page.locator(".confirm-booking-btn").click();

  // Step 3 - Naviage to booking detail
  await page.getByRole("button", { name: "View My Bookings" }).click();

  await expect(page).toHaveURL(`${BASE_URL}/bookings`);

  const myBookingsTable = page.locator("#booking-card");

  await expect(myBookingsTable.first()).toBeVisible();

  await myBookingsTable
    .first()
    .getByRole("button", { name: "View Details" })
    .click();

  await expect(page.getByText("Booking Information")).toBeVisible();

  // Step 4 - Validate booking ref
  const bookingRef = await page.locator("nav span.font-mono").innerText();
  const checkedEventTitle = await page.locator("h1").innerText();

  expect(bookingRef[0]).toBe(checkedEventTitle[0]);

  // Step 5 - Check refund eligibility
  await page.getByTestId("check-refund-btn").click();
  await expect(page.locator("#refund-spinner")).toBeVisible();

  await expect(page.locator("refund-spinner")).toBeHidden({ timeout: 6_000 });

  const refundEligibility = page.locator("#refund-result");

  // Step 6 - Validate result
  await expect(refundEligibility).toBeVisible();
  await expect(refundEligibility).toContainText("Not eligible for refund");
  await expect(refundEligibility).toContainText(
    "Group bookings (3 tickets) are non-refundable",
  );
});
