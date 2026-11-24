import { expect, test } from "@playwright/test";

test("Playwright Special locators", async ({ browser, page }) => {
  await page.goto("https://rahulshettyacademy.com/angularpractice/");

  await page.getByLabel("Check me out if you Love IceCreams!").click();
  await page.getByLabel("Employed").check();

  await page.getByLabel("Gender").selectOption("Female");
  await page.getByRole("button", { name: "Submit" }).click();
  await page.getByPlaceholder("Password").fill("abc123");

  await page
    .getByText("Success! The Form has been submitted successfully!.")
    .isVisible();

  // 5s default timeout for expect assertions
  await expect(
    page.getByText("Success! The Form has been submitted successfully!.")
  ).toBeVisible({ timeout: 10_000 });

  await page.getByRole("link", { name: "Shop" }).click();

  await page
    .locator("app-card")
    .filter({ hasText: "Nokia Edge" })
    .getByRole("button")
    .click();
});
