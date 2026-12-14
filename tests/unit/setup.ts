import { mount } from "@vue/test-utils";
import { createI18n } from "vue-i18n";
import { createMemoryHistory } from "vue-router";
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";
import type { Component } from "vue";
import en from "@/i18n/en";
import si from "@/i18n/si";
import { createAppRouter } from "@/router";

/**
 * Mounts a component with the same router and i18n setup as src/main.ts,
 * in the language of `path` (as App.vue would set it).
 */
export async function mountWithApp(component: Component, path = "/en/") {
  const router = createAppRouter(createMemoryHistory());
  router.push(path);
  await router.isReady();

  const lang = router.currentRoute.value.params.lang;
  const i18n = createI18n({
    locale: typeof lang === "string" ? lang : "en",
    fallbackLocale: "en",
    messages: { en, si },
  });

  const wrapper = mount(component, {
    global: {
      plugins: [router, i18n],
      components: { "font-awesome-icon": FontAwesomeIcon },
    },
  });

  return { wrapper, router, i18n };
}
