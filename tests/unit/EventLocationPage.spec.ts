import { describe, expect, it } from "vitest";
import EventLocationPage from "@/components/pages/EventLocationPage.vue";
import { mountWithApp } from "./setup";

describe("EventLocationPage", () => {
  it.each(["/en/location", "/si/location"])(
    "on %s shows every venue's address, parking and access texts",
    async (path) => {
      const { wrapper } = await mountWithApp(EventLocationPage, path);
      const t = wrapper.vm.$t;
      const venues = wrapper.vm.$tm("location.venue") as Record<
        string,
        unknown
      >[];

      expect(venues.length).toBeGreaterThan(0);
      venues.forEach((venue, i) => {
        for (const key of ["address.name", "parkingText", "accessText"]) {
          if (key === "accessText" && !("accessText" in venue)) continue;
          expect(wrapper.text()).toContain(t(`location.venue[${i}].${key}`));
        }
      });
      expect(wrapper.findAll("iframe")).toHaveLength(venues.length);
    }
  );
});
