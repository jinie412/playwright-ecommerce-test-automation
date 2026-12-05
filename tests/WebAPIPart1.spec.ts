import { test, expect, request } from "@playwright/test";

const loginPayLoad = {
  userEmail: "khanhhan@gmail.com",
  userPassword: "Ha123456*",
};

const orderPayLoad = {
  orders: [{ country: "India", productOrderedId: "6960eae1c941646b7a8b3ed3" }],
};

let token: string;
let orderId: string;

test.beforeAll(async () => {
  const apiContext = await request.newContext();
  const loginResponse = await apiContext.post(
    "https://rahulshettyacademy.com/api/ecom/auth/login",
    {
      data: loginPayLoad,
    },
  );

  expect(loginResponse.ok()).toBeTruthy();

  const loginResponseJson = await loginResponse.json();
  token = loginResponseJson.token;

  const orderResponse = await apiContext.post(
    "https://rahulshettyacademy.com/api/ecom/order/create-order",
    {
      data: orderPayLoad,
      headers: {
        Authorization: token,
        "Content-Type": "application/json",
      },
    },
  );

  const orderResponseJson = await orderResponse.json();
  orderId = orderResponseJson.orders[0];
});

test("@Webst Client App login", async ({ browser, page }) => {
  const productName = "ZARA COAT 3";
  const email = "khanhhan@gmail.com";
  const products = page.locator(".card-body");

  await page.addInitScript((value) => {
    window.localStorage.setItem("token", value);
  }, token);

  await page.goto("https://rahulshettyacademy.com/client");

  await page.getByRole("button", { name: "Orders" }).click();
  await page.locator("tbody").waitFor();

  const rows = page.locator("tbody tr");
  const rowsCount = await rows.count();

  for (let i = 0; i < rowsCount; i++) {
    const text = (await rows.nth(i).locator("th").textContent()) ?? "";
    if (orderId?.includes(text)) {
      await rows.nth(i).locator("button").first().click();
      break;
    }
  }
  await page.locator(".col-text").waitFor();
  const orderDetail = (await page.locator(".col-text").textContent()) ?? "";

  expect(orderId?.includes(orderDetail)).toBeTruthy();
});
