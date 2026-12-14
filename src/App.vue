<script lang="ts">
import HeaderComponent from "./components/HeaderComponent.vue";
import FooterComponent from "./components/FooterComponent.vue";
import SaveTheDatePage from "./components/pages/SaveTheDatePage.vue";
import eventConfig from "./event.config";

export default {
  components: {
    HeaderComponent,
    FooterComponent,
    SaveTheDatePage,
  },
  data() {
    return { saveTheDate: eventConfig.saveTheDate.enabled };
  },
  watch: {
    /** The language is the first part of the URL; pages without one are in English. */
    "$route.params.lang": {
      immediate: true,
      handler(lang: unknown) {
        const locale = typeof lang === "string" ? lang : "en";
        this.$i18n.locale = locale;
        document.documentElement.lang = locale === "si" ? "sl" : locale;
      },
    },
  },
};
</script>

<template>
  <!-- Save the date mode (event.config.ts): one page for every URL -->
  <main v-if="saveTheDate" class="p-0">
    <SaveTheDatePage />
  </main>
  <template v-else>
    <HeaderComponent />
    <main>
      <router-view></router-view>
    </main>
    <FooterComponent />
  </template>
</template>
