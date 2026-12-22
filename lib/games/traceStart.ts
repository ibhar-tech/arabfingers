/**
 * Where the pen first touches each letter: [right, down] in ems from the middle of the
 * letter on its writing line, in Noto Naskh. Letters that differ only in their dots
 * start at the same place.
 *
 * Follows the stroke arrows of Mamoun Sakkal's Naskh chart
 * (sakkal.com/articles/sakkal_arabic_alphabet.pdf). One exception: ع and غ start at
 * the open end of the small curve, one stroke as children learn it, where the
 * chart lifts a calligrapher's pen.
 */
const starts: Record<string, readonly [number, number]> = {
  ا: [0.01, -0.64],
  بتث: [0.25, -0.39],
  جحخ: [-0.21, -0.3],
  دذ: [0.05, -0.41],
  رز: [0.04, -0.34],
  سش: [0.4, -0.34],
  صض: [0.03, -0.11],
  طظ: [-0.11, -0.12],
  عغ: [0.05, -0.37],
  ف: [0.32, -0.33],
  ق: [0.22, -0.15],
  ك: [0.16, -0.63],
  ل: [0.15, -0.62],
  م: [-0.13, -0.22],
  ن: [0.18, -0.2],
  ه: [-0.03, -0.4],
  و: [0.15, -0.11],
  ي: [0.23, -0.29],
};

export const traceStart: Record<string, readonly [number, number]> = Object.fromEntries(
  Object.entries(starts).flatMap(([letters, at]) => [...letters].map((letter) => [letter, at])),
);
