import { afterEach, describe, expect, it } from "vitest";
import { flushPromises } from "@vue/test-utils";
import App from "@/App.vue";
import SaveTheDatePage from "@/components/pages/SaveTheDatePage.vue";
import eventConfig from "@/event.config";
import en from "@/i18n/en";
import { mountWithApp } from "./setup";

describe("Save the date", () => {
  const configured = { ...eventConfig.saveTheDate };
  const configuredFacebook = en.urls.facebook;
  afterEach(() => {
    Object.assign(eventConfig.saveTheDate, configured);
    en.urls.facebook = configuredFacebook;
  });

  it.each([true, false])(
    "shows the flyer only when enabled (%s)",
    async (flyer) => {
      eventConfig.saveTheDate.flyer = flyer;
      const { wrapper } = await mountWithApp(SaveTheDatePage);

      expect(wrapper.find('img[src="/images/flyer.jpg"]').exists()).toBe(flyer);
      expect(wrapper.find("h1").text()).toBe(wrapper.vm.$t("event.name"));
    }
  );

  it.each([
    ["https://www.facebook.com/events/1", true],
    ["", false],
  ])(
    "with urls.facebook %j, shows a Facebook link: %s",
    async (facebook, shown) => {
      en.urls.facebook = facebook; // restored in afterEach
      eventConfig.saveTheDate.flyer = true;
      eventConfig.saveTheDate.enabled = false; // the menu is only on the full site

      const site = await mountWithApp(App, "/en/");
      expect(site.wrapper.find('nav a[aria-label="Facebook"]').exists()).toBe(
        shown
      );

      const { wrapper } = await mountWithApp(SaveTheDatePage);
      expect(wrapper.find('a[aria-label="Facebook"]').exists()).toBe(shown);
      expect(wrapper.find("img").element.closest("a[href]") !== null).toBe(
        shown
      );
    }
  );

  it("in save the date mode, every URL shows only the save the date page", async () => {
    eventConfig.saveTheDate.enabled = true;
    const { wrapper, router } = await mountWithApp(App, "/en/schedule");
    await flushPromises();

    expect(wrapper.find("nav").exists()).toBe(false);
    expect(wrapper.text()).toContain(wrapper.vm.$t("event.tba"));

    await router.push("/si/registration");
    await flushPromises();
    expect(wrapper.find("form").exists()).toBe(false);
    expect(wrapper.text()).toContain(wrapper.vm.$t("event.tba"));
  });

  it("without save the date mode, the full site is shown", async () => {
    eventConfig.saveTheDate.enabled = false;
    const { wrapper } = await mountWithApp(App, "/en/schedule");
    await flushPromises();

    expect(wrapper.find("nav").exists()).toBe(true);
  });
});
