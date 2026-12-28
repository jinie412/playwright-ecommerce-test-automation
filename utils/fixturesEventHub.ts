import base, { Page, request, expect } from "@playwright/test";

type EventResponse = {
  success: boolean;
  data: {
    id: number;
    title: string;
    description: string;
    category: string;
    venue: string;
    city: string;
    eventDate: string;
    price: number;
    totalSeats: number;
    availableSeats: number;
    imageUrl: string;
    createdAt: string;
    updatedAt: string;
  };
  message: string;
};
type MyFixtures = {
  authenticatedPage: Page;
  createEvent: EventResponse;
};

const credentials = {
  email: "khanhhan@gmail.com",
  password: "Ha@123456",
};
const eventPayLoad = {
  title: "Tech Summit 2026",
  description: "A premier technology conference.",
  category: "Conference",
  venue: "Bangalore International Centre",
  city: "Bangalore",
  eventDate: "2026-12-29T09:00:00.000Z",
  price: 1500,
  totalSeats: 500,
  imageUrl: "",
};

const API_URL = "https://api.eventhub.rahulshettyacademy.com/api";

export const customtest = base.extend<MyFixtures>({
  authenticatedPage: async ({ browser }, use) => {
    const context = await browser.newContext();
    const page = await context.newPage();

    await page.goto("https://eventhub.rahulshettyacademy.com");

    await page.getByPlaceholder("you@email.com").fill(credentials.email);
    await page.getByLabel("Password").fill(credentials.password);

    await page.locator("#login-btn").click();

    await expect(page).not.toHaveURL(/\/login/);

    await use(page);
    await context.close();
  },

  createEvent: async ({}, use) => {
    const apiContext = await request.newContext();

    const loginResponse = await apiContext.post(`${API_URL}/auth/login`, {
      data: {
        email: credentials.email,
        password: credentials.password,
      },
    });
    expect(loginResponse.ok()).toBeTruthy();

    const { token } = await loginResponse.json();

    const eventResponse = await apiContext.post(`${API_URL}/events`, {
      data: eventPayLoad,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    expect(eventResponse.ok()).toBeTruthy();
    const eventResponseJson = await eventResponse.json();

    await use(eventResponseJson);

    await apiContext.delete(`${API_URL}/events/${eventResponseJson.data.id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    await apiContext.dispose();
  },
});
