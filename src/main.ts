import { createApp } from "vue";
import { createI18n } from "vue-i18n";
import { createWebHistory } from "vue-router";
import { library } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";
import { faEnvelope } from "@fortawesome/free-regular-svg-icons";
import { faFacebookF, faInstagram } from "@fortawesome/free-brands-svg-icons";
import { faBars } from "@fortawesome/free-solid-svg-icons";
import App from "./App.vue";
import en from "./i18n/en";
import si from "./i18n/si";
import { createAppRouter } from "./router";
import "bootstrap/dist/css/bootstrap.min.css";
import "./assets/main.css";

library.add(faEnvelope, faFacebookF, faInstagram, faBars);

// The page language comes from the URL (/en/..., /si/...); App.vue keeps the locale in sync.
const i18n = createI18n({
  locale: "en",
  fallbackLocale: "en",
  messages: { en, si },
});

createApp(App)
  .component("font-awesome-icon", FontAwesomeIcon)
  .use(createAppRouter(createWebHistory()))
  .use(i18n)
  .mount("#app");
