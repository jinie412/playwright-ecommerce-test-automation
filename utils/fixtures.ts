import base, { Page, request, expect } from "@playwright/test";

type MyFixtures = {
  authenticatedPage: Page;
  createOrder: { token: string; orderId: string };
};

const loginPayLoad = {
  userEmail: "khanhhan@gmail.com",
  userPassword: "Ha123456*",
};

const orderPayLoad = {
  orders: [{ country: "India", productOrderedId: "6960eae1c941646b7a8b3ed3" }],
};



export const customtest = base.extend<MyFixtures>({
  authenticatedPage: async ({ browser }, use) => {

    // set up
    const context = await browser.newContext();
    const page = await context.newPage();

    await page.goto("https://rahulshettyacademy.com/client");
    const userEmail = page.locator("#userEmail");
    const userPassword = page.locator("#userPassword");
    const loginBtn = page.locator("[value='Login']");

    await userEmail.fill("khanhhan@gmail.com");
    await userPassword.fill("Ha123456*");
    await loginBtn.click();

    await page.waitForLoadState("networkidle");
    await use(page);

    // teardown
    await context.close();
  },

  createOrder: async ({}, use) => {
    const apiContext = await request.newContext();

    // Login API
    const loginResponse = await apiContext.post(
      "https://rahulshettyacademy.com/api/ecom/auth/login",
      {
        data: loginPayLoad,
      },
    );

    

    const loginResponseJson = await loginResponse.json();
    const token = loginResponseJson.token;

    // Create order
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
    const orderId = orderResponseJson.orders[0];

    await use({token, orderId});
  },
});
