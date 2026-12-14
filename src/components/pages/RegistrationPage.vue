<script lang="ts">
import eventConfig from "../../event.config";
import messages from "../../i18n/en";
type Role = "Leader" | "Follower" | "";
type PairingMode = "solo" | "paired";

type Field =
  | "firstName"
  | "lastName"
  | "email"
  | "role"
  | "partnerEmail"
  | "terms";

const isEmail = (value: string) => /^\S+@\S+\.\S+$/.test(value.trim());

export default {
  data() {
    return {
      messages,
      registrationOpen: eventConfig.registrationOpen,
      groupDiscount: eventConfig.groupDiscount,

      firstName: "",
      lastName: "",
      email: "",
      country: "",
      role: "" as Role,
      pairingMode: "solo" as PairingMode,
      wsdcId: "",
      partnerEmail: "",
      groupCode: "",
      newsletter: false,
      acceptedTerms: false,
      comment: "",
      /** Honeypot: stays empty for people; Apps Script rejects submissions that fill it */
      website: "",

      showWorkshopLevelInfo: false,
      submitting: false,
      submitted: false,
      errorMessage: "",

      /** Fields to show validation errors for: after the person leaves them, or after submitting */
      touched: {
        firstName: false,
        lastName: false,
        email: false,
        role: false,
        partnerEmail: false,
        terms: false,
      } as Record<Field, boolean>,
    };
  },

  computed: {
    /** Info sections above the form: registration.<key> with title, intro and items. */
    infoSections(): { key: string; items: string[] }[] {
      const keys = ["coupleInfo", ...(this.groupDiscount ? ["groupInfo"] : [])];
      // groupInfo exists only on events with a group discount, so texts are looked up loosely
      const texts = this.messages.registration as any;
      return keys.map((key) => ({ key, items: texts[key]?.items ?? [] }));
    },

    emailValid(): boolean {
      return isEmail(this.email);
    },

    partnerEmailValid(): boolean {
      return this.pairingMode === "solo" || isEmail(this.partnerEmail);
    },

    formValid(): boolean {
      return (
        this.firstName.trim().length > 0 &&
        this.lastName.trim().length > 0 &&
        this.emailValid &&
        this.role !== "" &&
        this.partnerEmailValid &&
        this.acceptedTerms
      );
    },
  },

  watch: {
    pairingMode(value: PairingMode) {
      if (value === "solo") {
        this.partnerEmail = "";
        this.touched.partnerEmail = false;
      }
    },
  },

  methods: {
    markTouched(field: Field) {
      this.touched[field] = true;
    },

    async submitRegistration() {
      this.errorMessage = "";
      Object.assign(this.touched, {
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        terms: true,
        partnerEmail: this.pairingMode === "paired",
      });

      if (!this.formValid) {
        return;
      }

      this.submitting = true;

      const payload = {
        firstName: this.firstName.trim(),
        lastName: this.lastName.trim(),
        email: this.email.trim(),
        country: this.country.trim(),
        role: this.role,
        wsdcId: this.wsdcId.trim(),
        partnerEmail:
          this.pairingMode === "paired" ? this.partnerEmail.trim() : "",
        groupCode: this.groupDiscount ? this.groupCode.trim() : "",
        newsletter: this.newsletter,
        acceptedTerms: this.acceptedTerms,
        comment: this.comment.trim(),
        website: this.website,
      };

      try {
        const response = await fetch(eventConfig.registrationScriptUrl, {
          method: "POST",
          headers: {
            "Content-Type": "text/plain",
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        const result = JSON.parse(await response.text());

        if (!result.ok) {
          throw new Error(result.error ?? "Registration failed.");
        }

        this.submitted = true;
      } catch (error) {
        console.error(error);

        this.errorMessage = this.$t("registration.form.error") as string;
      } finally {
        this.submitting = false;
      }
    },
  },
};
</script>

<template>
  <section class="container py-4 py-lg-5">
    <header class="text-center mb-5">
      <h1 class="display-5 fw-bold mb-5 text-center">
        {{ $t("registration.pageTitle") }}
      </h1>

      <p v-if="!registrationOpen" class="lead mb-0">
        {{ $t("registration.opensSoonText") }}
      </p>
      <p
        v-else
        class="text-body-secondary mb-0"
        v-html="$t('registration.registrationInfoText')"
      ></p>
    </header>

    <div v-if="registrationOpen" class="row justify-content-center">
      <div class="col-12 col-lg-10">
        <!-- Registration status -->
        <section class="mb-5">
          <h2 class="h4 fw-bold mb-3">
            {{ $t("registration.statusInfo.title") }}
          </h2>

          <ol class="mb-0 ps-4">
            <li
              v-for="(_, i) in messages.registration.statusInfo.items"
              :key="i"
              class="mb-3 ps-1"
            >
              <strong>
                {{ $t(`registration.statusInfo.items[${i}].title`) }}
              </strong>

              <div class="mt-1">
                {{ $t(`registration.statusInfo.items[${i}].text`) }}
              </div>
            </li>
          </ol>
        </section>

        <!-- Signing up as a couple / as part of a group -->
        <section
          v-for="section in infoSections"
          :key="section.key"
          class="mb-5"
        >
          <h2 class="h4 fw-bold mb-2">
            {{ $t(`registration.${section.key}.title`) }}
          </h2>

          <p class="mb-2">
            {{ $t(`registration.${section.key}.intro`) }}
          </p>

          <ul class="mb-0 ps-4">
            <li v-for="(_, i) in section.items" :key="i" class="mb-1">
              {{ $t(`registration.${section.key}.items[${i}]`) }}
            </li>
          </ul>
        </section>

        <!-- Success -->
        <div v-if="submitted" class="text-center py-5">
          <h2 class="h3 fw-bold text-primary mb-3">
            {{ $t("registration.form.success.title") }}
          </h2>

          <p class="mb-0">
            {{ $t("registration.form.success.text") }}
          </p>
        </div>

        <!-- Form -->
        <form v-else novalidate @submit.prevent="submitRegistration">
          <!-- Honeypot for spam bots: hidden from people and screen readers -->
          <div class="honeypot" aria-hidden="true">
            <label for="website">Website</label>
            <input
              id="website"
              v-model="website"
              type="text"
              name="website"
              tabindex="-1"
              autocomplete="off"
            />
          </div>

          <h2 class="h4 fw-bold mb-3">
            {{ $t("registration.form.personalInfo") }}
          </h2>

          <div class="row g-3 mb-5">
            <div class="col-12 col-md-6">
              <label for="firstName" class="form-label">
                {{ $t("registration.form.firstName") }} *
              </label>

              <input
                id="firstName"
                v-model="firstName"
                type="text"
                class="form-control"
                :class="{
                  'is-invalid': touched.firstName && !firstName.trim(),
                }"
                autocomplete="given-name"
                @blur="markTouched('firstName')"
              />

              <div class="invalid-feedback">
                {{ $t("registration.form.validation.firstName") }}
              </div>
            </div>

            <div class="col-12 col-md-6">
              <label for="lastName" class="form-label">
                {{ $t("registration.form.lastName") }} *
              </label>

              <input
                id="lastName"
                v-model="lastName"
                type="text"
                class="form-control"
                :class="{
                  'is-invalid': touched.lastName && !lastName.trim(),
                }"
                autocomplete="family-name"
                @blur="markTouched('lastName')"
              />

              <div class="invalid-feedback">
                {{ $t("registration.form.validation.lastName") }}
              </div>
            </div>

            <div class="col-12 col-md-6">
              <label for="email" class="form-label">
                {{ $t("registration.form.email") }} *
              </label>

              <input
                id="email"
                v-model="email"
                type="email"
                class="form-control"
                :class="{
                  'is-invalid': touched.email && !emailValid,
                }"
                autocomplete="email"
                required
                @blur="markTouched('email')"
              />

              <div class="invalid-feedback">
                {{ $t("registration.form.validation.email") }}
              </div>
            </div>

            <div class="col-12 col-md-6">
              <label for="country" class="form-label">
                {{ $t("registration.form.country") }}
              </label>

              <input
                id="country"
                v-model="country"
                type="text"
                class="form-control"
                autocomplete="country-name"
              />
            </div>
          </div>

          <h2 class="h4 fw-bold mb-3">
            {{ $t("registration.form.workshopInfo") }}
          </h2>

          <!-- Role -->
          <fieldset class="mb-4">
            <legend class="form-label fs-6 mb-2">
              {{ $t("registration.form.role.label") }} *
            </legend>

            <div class="d-flex gap-4">
              <div
                v-for="option in ['Leader', 'Follower']"
                :key="option"
                class="form-check"
              >
                <input
                  :id="`role${option}`"
                  v-model="role"
                  type="radio"
                  class="form-check-input"
                  :value="option"
                  name="role"
                  @change="markTouched('role')"
                />

                <label class="form-check-label" :for="`role${option}`">
                  {{ $t(`registration.form.role.${option.toLowerCase()}`) }}
                </label>
              </div>
            </div>

            <div v-if="touched.role && !role" class="text-danger small mt-1">
              {{ $t("registration.form.validation.role") }}
            </div>
          </fieldset>

          <!-- Pairing -->
          <div class="mb-4 d-grid gap-2">
            <div
              v-for="(id, mode) in {
                solo: 'pairingSolo',
                paired: 'pairingPaired',
              }"
              :key="mode"
              class="form-check mb-0"
            >
              <input
                :id="id"
                v-model="pairingMode"
                type="radio"
                class="form-check-input"
                name="pairingMode"
                :value="mode"
              />

              <label class="form-check-label" :for="id">
                {{ $t(`registration.form.pairing.${mode}`) }}
              </label>
            </div>
          </div>

          <!-- Partner email -->
          <div v-if="pairingMode === 'paired'" class="mb-4">
            <label for="partnerEmail" class="form-label">
              {{ $t("registration.form.partnerEmail") }} *
            </label>

            <input
              id="partnerEmail"
              v-model="partnerEmail"
              type="email"
              class="form-control"
              :class="{
                'is-invalid': touched.partnerEmail && !partnerEmailValid,
              }"
              autocomplete="email"
              required
              @blur="markTouched('partnerEmail')"
            />

            <div class="invalid-feedback">
              {{ $t("registration.form.validation.partnerEmail") }}
            </div>

            <div class="form-text">
              {{ $t("registration.form.partnerEmailHelp") }}
            </div>
          </div>

          <!-- Group code -->
          <div v-if="groupDiscount" class="mb-4">
            <label for="groupCode" class="form-label">
              {{ $t("registration.form.groupCode") }}
            </label>

            <input
              id="groupCode"
              v-model="groupCode"
              type="text"
              class="form-control"
              autocomplete="off"
            />

            <div class="form-text">
              {{ $t("registration.form.groupCodeHelp") }}
            </div>
          </div>

          <!-- WSDC -->
          <div class="mb-4">
            <label for="wsdcId" class="form-label">
              {{ $t("registration.form.wsdcId") }}
            </label>

            <input
              id="wsdcId"
              v-model="wsdcId"
              type="text"
              class="form-control"
            />

            <div class="form-text">
              {{ $t("registration.form.wsdcIdHelp") }}

              <button
                type="button"
                class="border-0 bg-transparent p-0 ms-1 text-primary text-decoration-underline"
                style="font-size: inherit"
                :aria-expanded="showWorkshopLevelInfo"
                @click="showWorkshopLevelInfo = !showWorkshopLevelInfo"
              >
                {{ $t("registration.workshopLevels.why") }}
              </button>
            </div>

            <div
              v-if="showWorkshopLevelInfo"
              class="bg-body-tertiary rounded-3 p-3 mt-3"
            >
              <h3 class="h6 fw-bold mb-2">
                {{ $t("registration.workshopLevels.title") }}
              </h3>

              <p class="mb-2">
                {{ $t("registration.workshopLevels.intro") }}
              </p>

              <ul class="mb-3 ps-4">
                <li
                  v-for="(_, i) in messages.registration.workshopLevels.levels"
                  :key="i"
                  class="mb-1"
                >
                  <strong>
                    {{ $t(`registration.workshopLevels.levels[${i}].title`) }}
                  </strong>
                  —
                  {{ $t(`registration.workshopLevels.levels[${i}].text`) }}
                </li>
              </ul>

              <p class="mb-2">
                {{ $t("registration.workshopLevels.assignment") }}

                <a
                  href="https://www.worldsdc.com/registry-points/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {{ $t("registration.workshopLevels.wsdcLinkText") }}
                </a>
              </p>

              <p class="mb-0">
                {{ $t("registration.workshopLevels.audition") }}
              </p>
            </div>
          </div>

          <!-- Comment -->
          <div class="mb-4">
            <label for="comment" class="form-label">
              {{ $t("registration.form.comment") }}
            </label>

            <textarea
              id="comment"
              v-model="comment"
              class="form-control"
              rows="3"
            ></textarea>
          </div>

          <!-- Newsletter -->
          <div class="form-check mb-3">
            <input
              id="newsletter"
              v-model="newsletter"
              type="checkbox"
              class="form-check-input"
            />

            <label class="form-check-label" for="newsletter">
              {{ $t("registration.form.newsletter") }}
            </label>
          </div>

          <!-- Terms -->
          <div class="form-check mb-4">
            <input
              id="terms"
              v-model="acceptedTerms"
              type="checkbox"
              class="form-check-input"
              :class="{
                'is-invalid': touched.terms && !acceptedTerms,
              }"
              @change="markTouched('terms')"
              @blur="markTouched('terms')"
            />

            <label class="form-check-label" for="terms">
              {{ $t("registration.form.terms.before") }}

              <router-link
                :to="`/${$store.state.lang}/terms-and-conditions`"
                target="_blank"
              >
                {{ $t("registration.form.terms.link") }}
              </router-link>

              {{ $t("registration.form.terms.after") }} *
            </label>

            <div
              v-if="touched.terms && !acceptedTerms"
              class="text-danger small mt-1"
            >
              {{ $t("registration.form.validation.terms") }}
            </div>
          </div>

          <div v-if="errorMessage" class="alert alert-danger">
            {{ errorMessage }}
          </div>

          <div class="text-center mt-4">
            <button
              type="submit"
              class="btn btn-primary btn-lg px-4"
              :disabled="submitting"
            >
              {{
                submitting
                  ? $t("registration.form.submitting")
                  : $t("registration.form.submit")
              }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Honeypot for spam bots: off-screen, so people never see it */
.honeypot {
  position: absolute;
  left: -10000px;
  width: 1px;
  height: 1px;
  overflow: hidden;
}
</style>
