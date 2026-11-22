import { expect, test } from "@playwright/test";

test("@Webst Client App login", async ({ browser, page }) => {
  const productName = "ZARA COAT 3";
  const email = "khanhhan@gmail.com";
  const products = page.locator(".card-body");

  await page.goto("https://rahulshettyacademy.com/client");

  const userEmail = page.getByPlaceholder("email@example.com");
  const userPassword = page.getByPlaceholder("enter your passsword");
  const loginBtn = page.getByRole("button", { name: "Login" });

  await userEmail.fill("khanhhan@gmail.com");
  await userPassword.fill("Ha123456*");
  await loginBtn.click();

  //await page.waitForLoadState("networkidle");

  await page.locator(".card-body b").first().waitFor();
  const titles = await page.locator(".card-body b").allTextContents();
  console.log(titles);

  const count = await products.count();

  await page
    .locator(".card-body")
    .filter({ hasText: `${productName}` })
    .getByRole("button", { name: "Add To Cart" })
    .click();

  await page
    .getByRole("listitem")
    .getByRole("button", { name: "Cart" })
    .click();
  await page.locator("div li").first().waitFor();

  await expect(page.getByText(`${productName}`)).toBeVisible();

  // Checkout page
  await page.getByRole("button", { name: "Checkout" }).click();

  await page
    .locator(".field", { hasText: "Credit Card Number" })
    .getByRole("textbox")
    .fill("4242 4242 4242 4242");
  await page.locator("select.input").first().selectOption({ label: "08" });
  await page.locator("select.input").last().selectOption({ label: "30" });
  await page.locator('div.field:has(:text("CVV Code ")) input').fill("123");
  await page
    .locator('div.field:has(:text("Name on Card ")) input')
    .fill("Pham Van B");

  await page
    .getByPlaceholder("Select Country")
    .pressSequentially("ind", { delay: 150 });

  // const dropdown = page.locator(".ta-results");
  // await dropdown.waitFor();

  // const optionsCount = await dropdown.locator("button").count();
  // console.log(optionsCount);

  // for (let i = 0; i < optionsCount; ++i) {
  //   //console.log(await dropdown.locator("button").nth(i).textContent());
  //   if ((await dropdown.locator("button").nth(i).textContent()) === " India") {
  //     await dropdown.locator("button").nth(i).click();
  //     break;
  //   }
  // }

  await page.getByRole("button", { name: "India" }).nth(1).click();

  expect(page.locator(".user__name [type='text']").first()).toHaveText(email);

  await page.getByText("PLACE ORDER").click();

  await expect(page.getByText("Thankyou for the order.")).toBeVisible();

  const orderId = await page
    .locator(".em-spacer-1 .ng-star-inserted")
    .first()
    .textContent();

  console.log(orderId);

  await page.getByText("Orders History Page").click();
  await page.locator("tbody").waitFor();

  const rows = page.locator("tbody tr");
  const rowsCount = await rows.count();

  for (let i = 0; i < rowsCount; i++) {
    const text = (await rows.nth(i).locator("th").textContent()) ?? "";
    if (orderId?.includes(text)) {
      await rows.nth(i).getByRole("button", { name: "View" }).click();
      break;
    }
  }
  await page.locator(".col-text").waitFor();
  const orderDetail = (await page.locator(".col-text").textContent()) ?? "";
  expect(orderId?.includes(orderDetail)).toBeTruthy();
});
