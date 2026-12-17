import { readdirSync } from "node:fs";
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { middleware } from "@/middleware";

const sections = readdirSync("app/[locale]", { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith("["))
  .map((d) => d.name);

describe("links without a language", () => {
  it.each(sections)("/%s goes to its English copy", (section) => {
    const res = middleware(new NextRequest(`http://localhost/${section}/x`));
    expect(res.status).toBe(308);
    expect(new URL(res.headers.get("location")!).pathname).toBe(`/en/${section}/x`);
  });
});
