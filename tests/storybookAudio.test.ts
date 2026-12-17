import { describe, expect, it, vi } from "vitest";
import { createNarrator } from "@/components/storybook/narrator";

describe("createNarrator", () => {
  it("never lets two clips play at once", () => {
    const made: { src: string; stop: ReturnType<typeof vi.fn>; unload: ReturnType<typeof vi.fn> }[] = [];
    const n = createNarrator((src) => {
      const h = { src, play: vi.fn(), stop: vi.fn(), unload: vi.fn() };
      made.push(h);
      return h;
    });
    n.play("/a.mp3");
    n.play("/b.mp3");
    expect(made[0].stop).toHaveBeenCalled();
    expect(made[0].unload).toHaveBeenCalled();
    n.stop();
    expect(made[1].stop).toHaveBeenCalled();
  });
});
