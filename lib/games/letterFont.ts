/** The canvas font of the letters children trace and colour. */
export const letterFont = (px: number) => {
  const family = getComputedStyle(document.body).getPropertyValue("--font-noto-naskh").trim();
  return `800 ${px}px ${family || '"Noto Naskh Arabic"'}, serif`;
};

/**
 * Draws once the letter font has arrived: a canvas does not wait for a web font. On a
 * slow line it draws in the device's font after 1.5 s, and again when ours is there.
 *
 * Only the first family is asked for. The "Fallback" face next/font puts behind it
 * needs a font Android does not have, and one failure ends the wait for all of them.
 */
export function drawWithLetterFont(text: string, draw: () => void) {
  let live = true;
  const run = () => {
    if (live) draw();
  };
  const late = setTimeout(run, 1500);
  const ready = () => {
    clearTimeout(late);
    run();
  };
  document.fonts.load(letterFont(100).split(",")[0], text).then(ready, ready);
  return () => {
    live = false;
    clearTimeout(late);
  };
}

/**
 * The letter's ink around the point it is drawn at (centred, on the writing line), for
 * a 1 px font. Counted in pixels: Safari's engine answers measureText with the line's
 * box, not the ink's, so letters sat off centre there.
 */
export function letterInk(text: string) {
  const side = 600;
  const font = 200;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = side;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.font = letterFont(font);
  ctx.textAlign = "center";
  ctx.fillText(text, side / 2, side / 2);
  const px = ctx.getImageData(0, 0, side, side).data;
  let [l, r, t, b] = [side, 0, side, 0];
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      if (px[(y * side + x) * 4 + 3] > 127) [l, r, t, b] = [Math.min(l, x), Math.max(r, x + 1), Math.min(t, y), Math.max(b, y + 1)];
    }
  }
  return { left: (side / 2 - l) / font, top: (side / 2 - t) / font, width: (r - l) / font, height: (b - t) / font };
}
