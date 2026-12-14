<script lang="ts">
import HeaderComponent from "./components/HeaderComponent.vue";
import FooterComponent from "./components/FooterComponent.vue";

export default {
  components: {
    HeaderComponent,
    FooterComponent,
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
  <HeaderComponent />
  <main>
    <router-view></router-view>
    <!-- <SaveTheDatePage /> -->
  </main>
  <FooterComponent />
</template>
