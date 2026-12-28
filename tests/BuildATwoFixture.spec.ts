import { test, expect, Page, request } from "@playwright/test";

import { customtest } from "../utils/fixturesEventHub";

customtest(
  "Create Event and Verify",
  async ({ authenticatedPage, createEvent }) => {
    await authenticatedPage.goto(
      "https://eventhub.rahulshettyacademy.com/events",
    );

    await expect(
      authenticatedPage.getByText(createEvent.data.title),
    ).toBeVisible();
  },
);
