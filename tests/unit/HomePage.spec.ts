import { afterEach, describe, expect, it } from "vitest";
import HomePage from "@/components/pages/HomePage.vue";
import eventConfig from "@/event.config";
import { mountWithApp } from "./setup";

describe("HomePage", () => {
  const configuredOpen = eventConfig.registrationOpen;
  afterEach(() => {
    eventConfig.registrationOpen = configuredOpen;
  });

  it("links to the registration form when registration is open", async () => {
    eventConfig.registrationOpen = true;
    const { wrapper } = await mountWithApp(HomePage);
    expect(wrapper.find('a[href="/en/registration"]').exists()).toBe(true);
  });

  it("says registration opens soon, without a link, when it is closed", async () => {
    eventConfig.registrationOpen = false;
    const { wrapper } = await mountWithApp(HomePage);
    expect(wrapper.find('a[href="/en/registration"]').exists()).toBe(false);
    expect(wrapper.text()).toContain(
      wrapper.vm.$t("registration.opensSoonText")
    );
  });
});
