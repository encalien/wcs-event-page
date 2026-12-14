import { describe, expect, it } from "vitest";
import SchedulePage from "@/components/pages/SchedulePage.vue";
import en from "@/i18n/en";
import si from "@/i18n/si";
import { mountWithApp } from "./setup";

describe("SchedulePage", () => {
  it.each([
    ["/en/schedule", en],
    ["/si/schedule", si],
  ])(
    "on %s shows days, months and times in that language",
    async (path, messages) => {
      const { wrapper } = await mountWithApp(SchedulePage, path);
      const text = wrapper.text();

      for (const day of messages.workshops.schedule.days) {
        expect(text).toContain(day.date.day);
        expect(text).toContain(day.date.month);
        for (const slot of day.slots) expect(text).toContain(slot.time);
      }
    }
  );
});
