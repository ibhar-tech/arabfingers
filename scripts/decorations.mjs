/**
 * The drawings of the Ramadan decorations pack: a garland that spells رمضان كريم, a
 * lantern to cut and fold, and moons, stars and lanterns to hang.
 * scripts/build-worksheets.mjs puts them on A4 sheets, once in colour and once as
 * outlines to colour in. One unit is 0.1 mm on paper.
 */

const TEAL = "#0f7f80", ROSE = "#e9657a", VIOLET = "#6b55b8", SAFFRON = "#ffbe45", CREAM = "#fffaf0", GLASS = "#ffe39a", INK = "#1b3440";

/** These letters never join the letter after them. */
const NEVER_JOINS_NEXT = "اأإآدذرزوةىء";

/** Each letter of a word with the shape it has there: رمضان → ر مـ ـضـ ـا ن */
export function joinedForms(word) {
  const letters = [...word];
  return letters.map((letter, i) => {
    const before = i > 0 && !NEVER_JOINS_NEXT.includes(letters[i - 1]);
    const after = i < letters.length - 1 && !NEVER_JOINS_NEXT.includes(letter);
    return `${before ? "ـ" : ""}${letter}${after ? "ـ" : ""}`;
  });
}

/** The flags in reading order: a picture at each end and between the words. */
export function garland(greeting) {
  const [first, second] = greeting.split(" ").map((word) => joinedForms(word).map((letter) => ({ letter })));
  return [{ picture: "moon" }, ...first, { picture: "lantern" }, ...second, { picture: "star" }].map((flag, i) => ({ ...flag, number: i + 1 }));
}

/** Colours on the coloured sheets; white shapes with a dark line on the ones to colour in. */
const paint = (colour) => (fill, line = 5) => `fill="${colour ? fill : "#fff"}" stroke="${colour ? INK : "#3a3a3a"}" stroke-width="${line}" stroke-linejoin="round"`;

/** Eight-pointed star, the khatam of Arab tilework. */
function star(x, y, r) {
  const points = Array.from({ length: 16 }, (_, i) => {
    const a = (i * Math.PI) / 8 - Math.PI / 2, d = i % 2 ? r * 0.7654 : r;
    return `${(x + d * Math.cos(a)).toFixed(1)} ${(y + d * Math.sin(a)).toFixed(1)}`;
  });
  return `M${points.join("L")}Z`;
}

/** The new moon as it is seen after sunset, round side to the lower right; dots follow its curve. */
function moon(p, x, y, r, fill, dots) {
  const inner = r * 0.8, shift = r * 0.42;
  const cos = (r * r + shift * shift - inner * inner) / (2 * r * shift);
  const hx = -r * cos, hy = r * Math.sqrt(1 - cos * cos);
  const along = [-66, -44, -22, 0, 22, 44, 66].map((deg) => {
    const a = (deg * Math.PI) / 180, c = Math.cos(a);
    const edge = -shift * c + Math.sqrt(inner * inner - (shift * Math.sin(a)) ** 2);
    const mid = (r + edge) / 2;
    return `<circle cx="${(mid * c).toFixed(1)}" cy="${(mid * Math.sin(a)).toFixed(1)}" r="${((r - edge) * 0.2).toFixed(1)}" ${p(dots, 4)}/>`;
  });
  return `<g transform="translate(${x} ${y}) rotate(28)">
    <path d="M${hx.toFixed(1)} ${(-hy).toFixed(1)}A${r} ${r} 0 1 1 ${hx.toFixed(1)} ${hy.toFixed(1)}A${inner} ${inner} 0 1 0 ${hx.toFixed(1)} ${(-hy).toFixed(1)}Z" ${p(fill, 6)}/>${along.join("")}</g>`;
}

/** A hanging lantern, 400 wide and 520 high, drawn from its top left corner. */
function lantern(p, x, y, scale, body) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <circle cx="200" cy="30" r="22" fill="none" stroke="${INK}" stroke-width="10"/>
    <path d="M126 134C134 84 182 82 200 50C218 82 266 84 274 134Z" ${p(body, 7)}/>
    <path d="M120 158H280L334 236L302 432H98L66 236Z" ${p(body, 7)}/>
    <path d="M160 414V268C160 232 186 226 200 200C214 226 240 232 240 268V414Z" ${p(GLASS, 6)}/>
    <path d="M96 246L140 216V414H118Z M304 246L260 216V414H282Z" ${p(GLASS, 6)}/>
    <path d="${star(200, 322, 27)}" ${p(ROSE, 5)}/>
    <rect x="104" y="132" width="192" height="28" rx="9" ${p(SAFFRON, 7)}/>
    <rect x="84" y="430" width="232" height="28" rx="9" ${p(SAFFRON, 7)}/>
    <path d="M118 458H282L304 506H96Z" ${p(body, 7)}/></g>`;
}

const pointed = (left, right, top, side, tip) => {
  const w = right - left, mid = (left + right) / 2, at = (part) => side + (tip - side) * part;
  return `M${left} ${top}H${right}V${side}C${right} ${at(0.4)} ${right - w * 0.23} ${at(0.52)} ${right - w * 0.34} ${at(0.64)}C${right - w * 0.42} ${at(0.73)} ${mid + w * 0.03} ${at(0.86)} ${mid} ${tip}C${mid - w * 0.03} ${at(0.86)} ${left + w * 0.42} ${at(0.73)} ${left + w * 0.34} ${at(0.64)}C${left + w * 0.23} ${at(0.52)} ${left} ${at(0.4)} ${left} ${side}Z`;
};

/** One flag, 90 × 121 mm, with a strip on top that folds over the string. */
export function flag({ letter, picture, number }, colour) {
  const p = paint(colour), base = [TEAL, ROSE, VIOLET][(number - 1) % 3];
  const art = {
    moon: () => moon(p, 420, 575, 250, SAFFRON, CREAM) + `<path d="${star(330, 505, 76)}" ${p(base)}/>`,
    lantern: () => lantern(p, 200, 262, 1.25, TEAL),
    star: () => `<path d="${star(450, 610, 285)}" ${p(SAFFRON, 6)}/><path d="${star(450, 610, 190)}" ${p(base)}/><path d="${star(450, 610, 98)}" ${p(CREAM)}/>`,
  };
  return `<svg viewBox="0 0 900 1210" width="90mm" height="121mm" direction="ltr">
    <rect x="10" y="6" width="880" height="96" fill="#fff" stroke="#8a8a8a" stroke-width="3"/>
    <text x="40" y="66" font-size="34" font-weight="800" fill="#6b6b6b">${number}</text>
    <text x="450" y="64" font-size="27" text-anchor="middle" fill="#6b6b6b">fold over the string · <tspan font-family="Noto Naskh Arabic">اطوِ فوق الخيط</tspan></text>
    <path d="${pointed(10, 890, 102, 800, 1200)}" ${p(base, 6)}/>
    <path d="M10 102H890" stroke="#fff" stroke-width="6"/><path d="M10 102H890" stroke="#6b6b6b" stroke-width="4" stroke-dasharray="18 12"/>
    ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="${star(108 + i * 114, 166, 40)}" ${p(i % 2 ? CREAM : SAFFRON, 4)}/>`).join("")}
    <path d="${pointed(72, 828, 230, 775, 1108)}" ${p(CREAM)}/>
    ${letter
      ? `<text x="450" y="690" direction="rtl" text-anchor="middle" font-family="Noto Naskh Arabic" font-weight="700" font-size="${letter.length > 2 ? 540 : 640}" fill="${colour ? base : "#fff"}" ${colour ? "" : `stroke="#3a3a3a" stroke-width="14" stroke-linejoin="round" paint-order="stroke"`}>${letter}</text>`
      : art[picture]()}</svg>`;
}

/** Star-and-line lattice for the lantern's windows. */
function lattice(p, x, y, columns, rows, step) {
  const r = step * 0.36, cells = [];
  for (let row = 0; row < rows; row++) for (let col = 0; col < columns; col++) {
    const cx = x + col * step, cy = y + row * step;
    cells.push(`<path d="M${cx + r} ${cy}H${cx + step - r}M${cx} ${cy + r}V${cy + step - r}" stroke="${INK}" stroke-width="6"/><path d="${star(cx, cy, r)}" ${p((row + col) % 2 ? ROSE : SAFFRON, 5)}/>`);
  }
  return cells.join("");
}

const WIDE = 420, ROOF = 520, FLOOR = 1660;

/** One roof flap of the lantern, its point at the top. */
function roofFlap(p, i) {
  const mid = WIDE / 2;
  return `<path d="M0 ${ROOF}L${mid - 26} 92H${mid + 26}L${WIDE} ${ROOF}Z" ${p(i % 2 ? VIOLET : TEAL)}/>
    <path d="${star(mid, 400, 58)}" ${p(SAFFRON)}/><path d="${star(mid, 272, 34)}" ${p(CREAM)}/>`;
}

/** One wall: tile lattice on the even ones, the moon and the greeting on the odd ones. */
function wall(p, i, colour) {
  const mid = WIDE / 2, line = colour ? INK : "#3a3a3a", clip = `arch-${colour ? "colour" : "outline"}`;
  const arch = `M55 ${FLOOR - 70}V${ROOF + 330}C55 ${ROOF + 200} ${mid - 30} ${ROOF + 190} ${mid} ${ROOF + 90}C${mid + 30} ${ROOF + 190} ${WIDE - 55} ${ROOF + 200} ${WIDE - 55} ${ROOF + 330}V${FLOOR - 70}Z`;
  const word = (text, y) => `<text x="${mid}" y="${y}" direction="rtl" text-anchor="middle" font-family="Noto Naskh Arabic" font-weight="700" font-size="112" fill="${colour ? VIOLET : "#fff"}" ${colour ? "" : `stroke="${line}" stroke-width="9" stroke-linejoin="round" paint-order="stroke"`}>${text}</text>`;
  return `<path d="M0 ${ROOF}H${WIDE}V${FLOOR}${[3, 2, 1, 0].map((s) => `A52.5 60 0 0 1 ${s * 105} ${FLOOR}`).join("")}Z" ${p(i % 2 ? VIOLET : TEAL)}/>
    <path d="${arch}" ${p(i % 2 ? CREAM : GLASS, 6)}/>
    ${i % 2
      ? moon(p, mid - 14, ROOF + 440, 100, SAFFRON, CREAM) + word("رمضان", ROOF + 730) + word("كريم", ROOF + 880) + `<path d="${star(mid, FLOOR - 140, 42)}" ${p(ROSE, 5)}/>`
      : `<clipPath id="${clip}"><path d="${arch}"/></clipPath><g clip-path="url(#${clip})">${lattice(p, mid - 124, ROOF + 200, 3, 8, 124)}</g>`}
    <path d="${arch}" fill="none" stroke="${line}" stroke-width="6"/>
    ${[0, 1, 2, 3].map((s) => `<circle cx="${52.5 + s * 105}" cy="${FLOOR + 14}" r="15" ${p(SAFFRON, 4)}/>`).join("")}`;
}

/** The lantern flat on the paper, 179 × 174 mm: four walls, four roof flaps and a strip for glue. */
export function lanternNet(colour) {
  const p = paint(colour), left = 20, right = left + 4 * WIDE;
  const fold = (d) => `<path d="${d}" stroke="#fff" stroke-width="8"/><path d="${d}" stroke="#5b5b5b" stroke-width="4" stroke-dasharray="18 12"/>`;
  return `<svg viewBox="0 0 1820 1740" width="182mm" height="174mm" direction="ltr">
    <path d="M${right} ${ROOF}L${right + 95} ${ROOF + 60}V${FLOOR - 60}L${right} ${FLOOR}Z" fill="#fff" stroke="${INK}" stroke-width="5"/>
    <text transform="translate(${right + 60} ${(ROOF + FLOOR) / 2}) rotate(-90)" text-anchor="middle" font-size="36" fill="#5b5b5b">glue · <tspan font-family="Noto Naskh Arabic">ضع اللاصق هنا</tspan></text>
    ${[0, 1, 2, 3].map((i) => `<g transform="translate(${left + i * WIDE} 0)">
      <circle cx="${WIDE / 2}" cy="58" r="46" ${p(SAFFRON)}/>${roofFlap(p, i)}<circle cx="${WIDE / 2}" cy="52" r="13" fill="#fff" stroke="${INK}" stroke-width="4"/>
      ${wall(p, i, colour)}${fold(`M0 ${ROOF}H${WIDE}`)}${i ? fold(`M0 ${ROOF}V${FLOOR}`) : ""}</g>`).join("")}
    ${fold(`M${right} ${ROOF}V${FLOOR}`)}</svg>`;
}

/** The finished lantern seen from a corner, 36 × 62 mm: the same two walls, slanted. */
export function lanternDone(colour) {
  const p = paint(colour), front = [180, 262], apex = [180, 60], height = 0.27;
  // Puts a wall between two top corners, or a roof flap between them and the apex.
  const onto = ([ax, ay], [bx, by], art, top) => {
    const [cx, cy] = top ? [((ax + bx) / 2 - top[0]) / (ROOF - 92), ((ay + by) / 2 - top[1]) / (ROOF - 92)] : [0, height];
    const a = (bx - ax) / WIDE, b = (by - ay) / WIDE;
    return `<g transform="matrix(${a} ${b} ${cx} ${cy} ${top ? top[0] - a * (WIDE / 2) - cx * 92 : ax - cx * ROOF} ${top ? top[1] - b * (WIDE / 2) - cy * 92 : ay - cy * ROOF})">${art}</g>`;
  };
  const corners = [[70, 226], front, [290, 226]];
  return `<svg viewBox="0 0 360 620" width="36mm" height="62mm" direction="ltr">
    <path d="M180 0V52" stroke="#5b5b5b" stroke-width="3"/>
    ${[1, 0].map((i, side) => onto(corners[side], corners[side + 1], wall(p, i, colour)) + onto(corners[side], corners[side + 1], roofFlap(p, i), apex)).join("")}
    <circle cx="180" cy="56" r="13" ${p(SAFFRON, 3)}/></svg>`;
}

/** Two of each shape, the second one mirrored, so a pair glued back to back looks right from both sides. */
export function hangers(colour) {
  const p = paint(colour);
  const loop = (x, y) => `<circle cx="${x}" cy="${y}" r="40" ${p(CREAM)}/><circle cx="${x}" cy="${y}" r="12" fill="#fff" stroke="${INK}" stroke-width="4"/>`;
  const shapes = [
    loop(560, 80) + moon(p, 440, 400, 310, SAFFRON, ROSE),
    loop(450, 60) + `<path d="${star(450, 400, 305)}" ${p(VIOLET, 6)}/><path d="${star(450, 400, 214)}" ${p(SAFFRON)}/><path d="${star(450, 400, 128)}" ${p(CREAM)}/><path d="${star(450, 400, 58)}" ${p(ROSE)}/>`,
    lantern(p, 170, 18, 1.42, TEAL) + loop(454, 50),
  ];
  return shapes.flatMap((art) => ["", `transform="translate(900 0) scale(-1 1)"`].map((flip) => `<svg viewBox="0 0 900 760" width="90mm" height="76mm" direction="ltr"><g ${flip}>${art}</g></svg>`)).join("");
}
