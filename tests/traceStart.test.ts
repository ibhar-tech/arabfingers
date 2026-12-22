import { expect, it } from "vitest";
import { arabicLetters } from "@/lib/arabicMap";
import { traceStart } from "@/lib/games/traceStart";

// That each point lies on its letter is checked in the browser (tests/e2e/phone.spec.ts).
it("knows where the pen starts for every letter", () => {
  expect(Object.keys(traceStart).sort()).toEqual(arabicLetters.map((l) => l.ar).sort());
});
