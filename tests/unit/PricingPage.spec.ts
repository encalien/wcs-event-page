import { afterEach, describe, expect, it } from "vitest";
import PricingPage from "@/components/pages/PricingPage.vue";
import eventConfig from "@/event.config";
import { mountWithApp } from "./setup";

describe("PricingPage", () => {
  const configuredTier = eventConfig.currentPriceTier;
  afterEach(() => {
    eventConfig.currentPriceTier = configuredTier;
  });

  it.each([0, 1, 2])(
    "highlights only price tier %i when it is on sale",
    async (tier) => {
      eventConfig.currentPriceTier = tier;
      const { wrapper } = await mountWithApp(PricingPage);
      const highlighted = wrapper
        .findAll("article")
        .map((card, i) => (card.attributes("aria-current") ? i - 1 : null)) // card 0 is the Full Pass
        .filter((i) => i !== null);
      expect(highlighted).toEqual([tier]);
    }
  );
});
