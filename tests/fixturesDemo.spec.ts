import { test, expect } from "@playwright/test";
import { customtest } from "../utils/fixtures";

customtest("Fixtures demo", async ({ authenticatedPage, createOrder }) => {
  // Login to application and verify if the order is created from History page

  await authenticatedPage.goto("https://rahulshettyacademy.com/client");

  await authenticatedPage.getByRole("button", { name: "Orders" }).click();
  await authenticatedPage.locator("tbody").waitFor();

  await expect(authenticatedPage.getByText(createOrder.orderId)).toBeVisible();


  
});


