import { expect, test, type Page } from "@playwright/test";
import eventConfig from "../../src/event.config";

const pages = [
  "/",
  "/staff",
  "/schedule",
  "/pricing",
  "/location",
  "/registration",
  "/terms-and-conditions",
];

/** Collects JS errors and failed requests to our own server while the page loads. */
function watchForErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`JS error: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console: ${m.text()}`);
  });
  page.on("response", (r) => {
    if (r.url().startsWith("http://localhost") && r.status() >= 400)
      errors.push(`${r.status()} ${r.url()}`);
  });
  return errors;
}

test("page title and share tags come from event.config.ts", async ({
  page,
}) => {
  await page.goto("/en/");
  await expect(page).toHaveTitle(eventConfig.title);
  const html = await page.content();
  expect(html).not.toContain("%EVENT_");
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    new URL(eventConfig.ogImage, eventConfig.url).href // Facebook needs an absolute URL
  );
});

test("event images exist", async ({ request }) => {
  const { saveTheDate } = eventConfig;
  for (const image of [
    eventConfig.ogImage,
    eventConfig.heroImage,
    eventConfig.heroImageMobile,
    ...(saveTheDate.enabled && saveTheDate.flyer ? ["/images/flyer.jpg"] : []),
  ]) {
    const response = await request.get(image);
    expect(response.status(), image).toBe(200);
    expect(response.headers()["content-type"], image).toMatch(/^image\//);
  }
});

test.describe("full site", () => {
  test.skip(eventConfig.saveTheDate.enabled, "save the date mode is on");

  for (const lang of ["en", "si"]) {
    for (const path of pages) {
      const url = `/${lang}${path === "/" ? "/" : path}`;

      test(`${url} loads`, async ({ page }) => {
        const errors = watchForErrors(page);
        await page.goto(url);

        await expect(page.locator("header nav")).toBeVisible();
        await expect(page.locator("main")).not.toBeEmpty();
        await expect(page.locator("footer")).toBeAttached();
        await expect(page.locator("main")).not.toContainText(
          /404|[a-z]+\.[a-z]+\.[a-zA-Z]+/,
          {
            // raw i18n keys such as "home.aboutWCS.title" mean a missing text
            useInnerText: true,
          }
        );
        await page.waitForLoadState("networkidle");
        expect(errors).toEqual([]);
      });
    }
  }

  test("the bare domain opens the English home page", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/en\/?$/);
    await expect(page.locator("main")).not.toBeEmpty();
  });

  test("unknown pages show the not found page", async ({ page }) => {
    await page.goto("/en/does-not-exist");
    await expect(page.locator("main h1")).toContainText("404");
  });

  test("language switch keeps you on the same page", async ({ page }) => {
    await page.goto("/en/schedule");
    const menuButton = page.locator("button.navbar-toggler");
    if (await menuButton.isVisible()) await menuButton.click();
    await page.getByRole("link", { name: "SI", exact: true }).click();
    await expect(page).toHaveURL(/\/si\/schedule$/);
    await expect(page.locator("html")).toBeAttached();
  });

  test("registration page matches the open/closed setting", async ({
    page,
  }) => {
    await page.goto("/en/registration");
    if (!eventConfig.registrationOpen) {
      await expect(page.locator("form")).toHaveCount(0);
      await expect(page.getByText("Registration opens soon.")).toBeVisible();
      return;
    }
    for (const id of ["#firstName", "#lastName", "#email", "#terms"]) {
      await expect(page.locator(id)).toBeEditable();
    }
    await expect(page.locator('button[type="submit"]')).toBeEnabled();
  });
});

test.describe("save the date mode", () => {
  test.skip(!eventConfig.saveTheDate.enabled, "save the date mode is off");

  for (const url of ["/en/", "/si/", "/en/schedule", "/si/registration"]) {
    test(`${url} shows only the save the date page`, async ({ page }) => {
      const errors = watchForErrors(page);
      await page.goto(url);

      await expect(page.locator("main h1")).toBeVisible();
      await expect(page.locator("header nav")).toHaveCount(0);
      await expect(page.locator("form")).toHaveCount(0);
      await page.waitForLoadState("networkidle");
      expect(errors).toEqual([]);
    });
  }
});
