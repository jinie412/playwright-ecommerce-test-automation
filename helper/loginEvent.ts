import { test, expect, Page } from "@playwright/test";

const BASE_URL = "https://eventhub.rahulshettyacademy.com";

export async function loginAndGoToEvents(page: Page, credentials: { email: string; password: string }) {
  await page.goto(BASE_URL);
  await page.getByPlaceholder("you@email.com").fill(credentials.email);
  await page.getByLabel("Password").fill(credentials.password);

  await page.locator("#login-btn").click();

  await page.locator("#nav-events").click();
}