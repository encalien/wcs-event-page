import { describe, expect, it } from "vitest";
import { createMemoryHistory, type RouteLocationNormalized } from "vue-router";
import { createAppRouter } from "@/router";
import HomePage from "@/components/pages/HomePage.vue";
import StaffPage from "@/components/pages/StaffPage.vue";
import SchedulePage from "@/components/pages/SchedulePage.vue";
import PricingPage from "@/components/pages/PricingPage.vue";
import EventLocationPage from "@/components/pages/EventLocationPage.vue";
import RegistrationPage from "@/components/pages/RegistrationPage.vue";
import TermsAndConditionsPage from "@/components/pages/TermsAndConditionsPage.vue";
import NotFoundPage from "@/components/pages/NotFoundPage.vue";

const router = createAppRouter(createMemoryHistory());
const pageAt = (path: string) =>
  router.resolve(path).matched[0]?.components?.default;

const pages = {
  "/staff": StaffPage,
  "/schedule": SchedulePage,
  "/pricing": PricingPage,
  "/location": EventLocationPage,
  "/registration": RegistrationPage,
  "/terms-and-conditions": TermsAndConditionsPage,
};

describe("routes", () => {
  for (const [path, page] of Object.entries(pages)) {
    for (const prefix of ["", "/en", "/si"]) {
      const url = prefix + path;
      it(`${url} shows ${page.__name ?? path}`, () => {
        expect(pageAt(url)).toBe(page);
      });
    }
  }

  it.each(["/en", "/en/", "/si", "/si/"])("%s shows the home page", (url) => {
    expect(pageAt(url)).toBe(HomePage);
  });

  it("/ redirects to the English home page", async () => {
    await router.push("/");
    expect(router.currentRoute.value.path).toBe("/en/");
  });

  it.each(["/does-not-exist", "/en/does-not-exist", "/de/schedule"])(
    "%s shows the not found page",
    (url) => {
      expect(pageAt(url)).toBe(NotFoundPage);
    }
  );

  it("starts a new page at the top, and back/forward returns to where you were", () => {
    const scroll = router.options.scrollBehavior!;
    const [to, from] = ["/en/pricing", "/en/"].map(
      (path) => router.resolve(path) as unknown as RouteLocationNormalized
    );

    expect(scroll(to, from, null)).toEqual({ top: 0 });
    expect(scroll(to, from, { left: 0, top: 500 })).toEqual({
      left: 0,
      top: 500,
    });
  });
});
