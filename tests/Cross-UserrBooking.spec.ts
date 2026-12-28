import { test, expect, Page, request } from "@playwright/test";
import { loginAndGoToEvents } from "../helper/loginEvent";

const credentialsA = {
  email: "khanhhan@gmail.com",
  password: "Ha@123456",
};

const credentialsB = {
  email: "student2026@example.com",
  password: "secret123",
};

const BASE_URL = "https://eventhub.rahulshettyacademy.com";
const API_URL = "https://api.eventhub.rahulshettyacademy.com/api";

test("Cross-user booking test", async ({ page }) => {
  const apiContext = await request.newContext();
  const loginResponseA = await apiContext.post(`${API_URL}/auth/login`, {
    data: credentialsA,
  });

  expect(loginResponseA.ok()).toBeTruthy();

  const loginResponseAJson = await loginResponseA.json();
  const tokenA = loginResponseAJson.token;

  const eventResponse = await apiContext.get(`${API_URL}/events`, {
    headers: {
      Authorization: `Bearer ${tokenA}`,
    },
  });

  expect(eventResponse.ok()).toBeTruthy();
  const eventResponseJson = await eventResponse.json();

  const eventId = eventResponseJson.data[0].id;

  const bookingResponse = await apiContext.post(`${API_URL}/bookings`, {
    headers: {
      Authorization: `Bearer ${tokenA}`,
    },
    data: {
      eventId: eventId,
      customerName: "A user",
      customerEmail: "khanhhan@gmail.com",
      customerPhone: "+91-9876543210",
      quantity: 1,
    },
  });

  expect (bookingResponse.ok()).toBeTruthy();

  const userABookingId = (await bookingResponse.json()).data.id;


  await loginAndGoToEvents(page, credentialsB);

  await page.goto(`${BASE_URL}/bookings/${userABookingId}`, {
    waitUntil: "networkidle",
  });
 

  await expect(page.getByText("Access Denied")).toBeVisible();
  await expect (page.getByText("You are not authorized to view this booking")).toBeVisible();
});
