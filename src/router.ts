import HomePage from "./components/pages/HomePage.vue";
import StaffPage from "./components/pages/StaffPage.vue";
import EventLocationPage from "./components/pages/EventLocationPage.vue";
import NotFoundPage from "./components/pages/NotFoundPage.vue";
import SchedulePage from "./components/pages/SchedulePage.vue";
import RegistrationPage from "./components/pages/RegistrationPage.vue";
import PricingPage from "./components/pages/PricingPage.vue";
import TermsAndConditionsPage from "./components/pages/TermsAndConditionsPage.vue";
import type { Component } from "vue";
import {
  createRouter,
  type RouteRecordRaw,
  type RouterHistory,
} from "vue-router";

const pages: [string, Component][] = [
  ["", HomePage],
  ["staff", StaffPage],
  ["schedule", SchedulePage],
  ["pricing", PricingPage],
  ["location", EventLocationPage],
  ["registration", RegistrationPage],
  ["terms-and-conditions", TermsAndConditionsPage],
];

export const routes: RouteRecordRaw[] = [
  // Every page in English or Slovenian: /en/schedule, /si/schedule
  ...pages.map(([path, component]) => ({
    path: `/:lang(en|si)/${path}`,
    component,
  })),
  // The bare domain opens the English home page
  { path: "/", redirect: "/en/" },
  // Old links without a language show the page in English: /schedule
  ...pages
    .filter(([path]) => path)
    .map(([path, component]) => ({ path: `/${path}`, component })),
  { path: "/:pathMatch(.*)*", component: NotFoundPage },
];

export function createAppRouter(history: RouterHistory) {
  return createRouter({
    history,
    routes,
    // A new page starts at the top; back/forward returns to where you were.
    scrollBehavior: (_to, _from, savedPosition) => savedPosition ?? { top: 0 },
  });
}
