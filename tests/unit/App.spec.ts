import { describe, expect, it } from "vitest";
import { flushPromises } from "@vue/test-utils";
import App from "@/App.vue";
import { mountWithApp } from "./setup";

describe("App", () => {
  it.each([
    ["/si/schedule", "si", "sl"],
    ["/en/schedule", "en", "en"],
    ["/schedule", "en", "en"],
  ])("on %s shows the page in %s", async (path, locale, htmlLang) => {
    const { router, i18n } = await mountWithApp(App, "/si/");

    await router.push(path);
    await flushPromises();

    expect(i18n.global.locale).toBe(locale);
    expect(document.documentElement.lang).toBe(htmlLang);
  });

  it("sends visitors of the bare domain to the English home page", async () => {
    const { router } = await mountWithApp(App, "/");

    expect(router.currentRoute.value.path).toBe("/en/");
  });
});
