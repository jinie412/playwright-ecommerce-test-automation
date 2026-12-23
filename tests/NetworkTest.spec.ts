import { test, expect } from "playwright/test";
import { customtest } from "../utils/fixtures";

const fakePayLoadOrders = { data: [], message: "No Orders" };

customtest("Network Response Interception", async ({ authenticatedPage }) => {
  await authenticatedPage.route(
    "https://rahulshettyacademy.com/api/ecom/order/get-orders-for-customer/*",
    async (route) => {
      const response = await route.fetch(); // Receive the original response from the server before modifying it

      await route.fulfill({ response, json: fakePayLoadOrders }); // Modify the response and send it back to the browser
    },
  );
  await authenticatedPage.getByRole("button", { name: "Orders" }).click();

  await expect(
    authenticatedPage.getByText(
      "You have No Orders to show at this time. Please Visit Back Us",
    ),
  ).toBeVisible();

  // Browser send request -> API gives response -> {} -> Response renders on browser
});
