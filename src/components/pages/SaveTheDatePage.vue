<script lang="ts">
import eventConfig from "../../event.config";

export default {
  data() {
    return {
      showFlyer: eventConfig.saveTheDate.flyer,
      // Every event uses this file name (public/images/flyer.jpg): replace the file to change the flyer.
      // Bound, not a plain src, so the build works on events that have no flyer file.
      flyerUrl: "/images/flyer.jpg",
    };
  },
};
</script>

<template>
  <section
    class="min-vh-100 my-0 px-3 py-5 d-flex flex-column justify-content-center align-items-center text-center"
  >
    <!-- Without a Facebook event (urls.facebook is ""), the flyer is not a link -->
    <a
      v-if="showFlyer"
      :href="$t('urls.facebook') || undefined"
      target="_blank"
      rel="noopener noreferrer"
    >
      <img
        :src="flyerUrl"
        :alt="$t('event.name')"
        class="flyer img-fluid rounded-2 mb-4"
      />
    </a>

    <h1 class="display-5 fw-bold mb-3">{{ $t("event.name") }}</h1>
    <p class="fs-5 mb-4">{{ $t("event.tba") }}</p>

    <div class="d-flex gap-3 fs-4">
      <a :href="'mailto:' + $t('contact.email')" class="p-2" aria-label="Email">
        <font-awesome-icon icon="fa-regular fa-envelope" />
      </a>
      <a
        v-if="$t('urls.facebook')"
        :href="$t('urls.facebook')"
        target="_blank"
        rel="noopener noreferrer"
        class="p-2"
        aria-label="Facebook"
      >
        <font-awesome-icon icon="fa-brands fa-facebook-f" />
      </a>
    </div>
  </section>
</template>

<style scoped>
.flyer {
  max-height: 60vh;
}
</style>
