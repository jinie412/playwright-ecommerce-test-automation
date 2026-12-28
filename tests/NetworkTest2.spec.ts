import { test, expect } from "playwright/test";
import { customtest } from "../utils/fixtures";

customtest("Security test requests interception", async ({ page }) => {
  await page.goto("https://rahulshettyacademy.com/client");
  const userEmail = page.locator("#userEmail");
  const userPassword = page.locator("#userPassword");
  const loginBtn = page.locator("[value='Login']");

  await userEmail.fill("khanhhan@gmail.com");
  await userPassword.fill("Ha123456*");
  await loginBtn.click();

  await page.route(
    "https://rahulshettyacademy.com/api/ecom/order/get-orders-details?id=*",
    async (route) => {
      route.continue({
        url: "https://rahulshettyacademy.com/client/#/dashboard/order-details/6b31b9dfe8731b3270fb8bc0",
      });
    },
  );
  await page.waitForLoadState("networkidle");
  await page.locator(".card-body b").first().waitFor();

  await page.locator("button[routerlink*='myorders']").click();

  await page.locator("button:has-text('View')").first().click();
  await expect(
    page.getByText("You are not authorize to view this order"),
  ).toBeVisible();
});
