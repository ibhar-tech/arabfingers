import { describe, expect, it } from "vitest";
import { garland, joinedForms } from "@/scripts/decorations.mjs";

const letters = (forms: string[]) => forms.join("").replaceAll("ـ", "");

describe("the Ramadan garland", () => {
  it("draws each letter the way it joins inside the word", () => {
    // ر، ا، ك then ر never hold on to the letter after them.
    expect(joinedForms("رمضان")).toEqual(["ر", "مـ", "ـضـ", "ـا", "ن"]);
    expect(joinedForms("كريم")).toEqual(["كـ", "ـر", "يـ", "ـم"]);
  });

  it("spells رمضان كريم, one letter to a flag, with a picture between the words", () => {
    const flags = garland("رمضان كريم");
    expect(letters(flags.map((f) => f.letter ?? " ")).trim()).toBe("رمضان كريم");
    expect(flags.map((f) => f.number)).toEqual(flags.map((_, i) => i + 1));
    expect(flags[0].picture).toBeTruthy();
    expect(flags.at(-1)?.picture).toBeTruthy();
    expect(flags.length % 4, "four flags fill a sheet").toBe(0);
  });
});
