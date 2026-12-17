#!/usr/bin/env node
/**
 * Story paintings + narration, made on the hidden Chrome fleet (~/socials/chrome-fleet)
 * and finished here for the StoryBook reader (components/storybook).
 *
 *   node scripts/story-media.mjs jobs <slug> [--frame] --voice-ar <V> --voice-en <V> [--style-ar "…"] [--style-en "…"]
 *        writes fleet job JSONs to .media-work/<slug>/ (submit each with `sbatch submit <job> --wait`)
 *   node scripts/story-media.mjs finish <slug>
 *        fleet outputs → public/images/stories/<slug>/NN.webp, public/audio/stories/<slug>/NN_{ar,en}.mp3,
 *        timings.json (Whisper word starts) and .media-work/<slug>/qa.md (transcript vs text)
 *   node scripts/story-media.mjs frame
 *        fleet frame outputs → public/images/storybook/{frame,page}.webp
 *   node scripts/story-media.mjs spots
 *        writes the hub-card art job (scripts/assets/spot-art.json) to .media-work/_spots.json and turns
 *        whatever the fleet has already made into public/images/spots/<name>.webp; also cuts each
 *        story's card cover from the scene number listed under "covers", and groups the vegetables' cut-outs
 *        into vegetables.webp
 *
 * <slug> is a story (lib/stories.ts) or a vegetable (lib/vegetables.ts). A vegetable's pictures are
 * described in scripts/assets/vegetable-art.json; its first page is a cut-out on a transparent background.
 *
 * Paths must match lib/storyMedia.ts. Fleet output folders must sit under one of the
 * bridge's allowed roots, hence gc_pro_plus/arabfingers. Arabic never goes in a picture.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { stories } from "../lib/stories.ts";
import { vegetables } from "../lib/vegetables.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const FLEET_OUT = join(homedir(), "Desktop/gc_pro_plus/arabfingers");
const WORK = join(ROOT, ".media-work");
const WHISPER = join(homedir(), "socials/workers");
const NO_TEXT = "STRICT: zero text, zero letters, zero numbers, zero logos, zero signatures.";
const STYLE = readFileSync(join(ROOT, "scripts/assets/story-style.txt"), "utf8").trim();
const CAST = JSON.parse(readFileSync(join(ROOT, "scripts/assets/story-cast.json"), "utf8"));
const VEG_ART = JSON.parse(readFileSync(join(ROOT, "scripts/assets/vegetable-art.json"), "utf8"));
const TTS = { accounts: [2, 3, 5, 6, 1, 4], allow_u0: false, model: "gemini-3.8-flash-tts" };
const STYLE_AR =
  "Warm, gentle bedtime storyteller reading a picture book aloud to a 4-year-old in clear Modern Standard Arabic. Slow, calm pace, every vowel and case ending pronounced exactly as written in the tashkeel, a small pause at each full stop, smiling tone.";
const STYLE_EN = "Warm, gentle bedtime storyteller reading a picture book aloud to a 4-year-old. Slow, calm, clear pace, smiling tone.";

const pad2 = (i) => String(i + 1).padStart(2, "0");
const [cmd, slug] = process.argv.slice(2);
const flag = (name) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : undefined;
};
const write = (p, data) => {
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, typeof data === "string" ? data : JSON.stringify(data, null, 1) + "\n");
};
const story = () => {
  const v = vegetables.find((x) => x.slug === slug);
  if (v) return { set: "vegetables", titleEn: v.nameEn, scenes: v.pages };
  const s = stories.find((x) => x.slug === slug);
  if (s) return { set: "stories", titleEn: s.titleEn, scenes: s.scenes };
  throw new Error(`unknown slug: ${slug}`);
};
/** The fleet saves an item as <name>.<ext>; take whatever image/audio it chose. */
const find = (dir, name, exts) => {
  const f = existsSync(dir) && readdirSync(dir).find((n) => exts.some((e) => n === `${name}.${e}`));
  return f ? join(dir, f) : null;
};
const sh = (bin, args) => execFileSync(bin, args, { stdio: ["ignore", "pipe", "pipe"] }).toString();

function jobs() {
  const s = story();
  const veg = s.set === "vegetables" ? VEG_ART[slug] : undefined;
  const cast = veg ? veg.cast : CAST[slug];
  if (!cast) throw new Error(`describe ${slug} in scripts/assets/${s.set === "vegetables" ? "vegetable-art" : "story-cast"}.json`);
  const voiceAr = flag("voice-ar"), voiceEn = flag("voice-en");
  if (!voiceAr || !voiceEn) throw new Error("--voice-ar and --voice-en are required");
  const out = join(FLEET_OUT, slug);
  const dir = join(WORK, slug);
  if (veg)
    write(join(dir, "hello.json"), {
      name: `arabfingers_${slug}_hello`,
      title: `ArabFingers vegetable ${slug} cut-out`,
      kind: "aistudio_image",
      output_dir: join(out, "images"),
      config: { accounts: [1, 3, 4, 6], aspect_ratio: "3:4", resolution: "2K", background: "Transparent" },
      items: [{ name: pad2(0), prompt: `${cast} ${veg.pages[0]} A single die-cut sticker of the character alone, with no ground, no shadow, no border and nothing behind it. Hand-painted in soft watercolour and coloured pencil with fine loose ink outlines, like a cosy picture book. ${NO_TEXT}` }],
    });
  write(join(dir, "images.json"), {
    name: `arabfingers_${slug}_images`,
    title: `ArabFingers story ${slug} scene paintings`,
    kind: "aistudio_image",
    output_dir: join(out, "images"),
    config: { accounts: [1, 3, 4, 6], aspect_ratio: "4:3", resolution: "2K", background: "Opaque" },
    items: s.scenes.map((sc, i) => ({
      name: pad2(i),
      prompt: veg
        ? `${cast} ${veg.pages[i]} No speech bubbles. ${STYLE} ${NO_TEXT}`
        : `Character guide (draw only the characters this moment needs): ${cast} Illustrate scene ${i + 1} of ${s.scenes.length} of the story "${s.titleEn}": ${sc.en} Show the moment through pose and expression, with no speech bubbles. ${STYLE} ${NO_TEXT}`,
    })).slice(veg ? 1 : 0),
  });
  for (const [lang, voice, style] of [["ar", voiceAr, flag("style-ar") ?? STYLE_AR], ["en", voiceEn, flag("style-en") ?? STYLE_EN]]) {
    write(join(dir, `tts_${lang}.json`), {
      name: `arabfingers_${slug}_tts_${lang}`,
      title: `ArabFingers story ${slug} narration ${lang} (${voice})`,
      kind: "aistudio_tts",
      output_dir: join(out, `tts_${lang}`),
      config: { voice, style, ...TTS },
      items: s.scenes.map((sc, i) => ({ name: pad2(i), text: (lang === "ar" ? sc.ar : sc.en).replaceAll("\n", " ") })),
    });
  }
  if (process.argv.includes("--frame")) {
    const desk = "seen from directly above, lying on a pale sage-green painted wooden desk with soft window light";
    const frameJob = (name, ratio, prompt) =>
      write(join(WORK, `_frame/${name}.json`), {
        name: `arabfingers_storybook_${name}`,
        title: `ArabFingers storybook ${name}`,
        kind: "aistudio_image",
        output_dir: join(FLEET_OUT, "_frame"),
        config: { accounts: [1, 3, 4, 6], aspect_ratio: ratio, resolution: "2K", background: "Opaque" },
        items: [{ name, prompt: `${prompt} ${NO_TEXT}` }],
      });
    frameJob("frame", "3:2", `A hand-painted open spiral-bound sketchbook ${desk}: two large completely blank warm cream pages with deckled edges and faint paper grain, brass spiral rings down the centre, a deep leaf-green cloth cover showing around the pages, a strip of saffron washi tape on one top corner, a terracotta ribbon bookmark hanging from the bottom, a coloured pencil and a small olive sprig resting on the desk at the edges. The two pages fill most of the picture and are empty. Soft watercolour and gouache, cosy picture-book style.`);
    frameJob("page", "3:4", `A single hand-painted portrait sheet of warm cream sketchbook paper ${desk}: deckled edges, faint paper grain, completely blank, filling almost the whole picture, a hint of leaf-green cover behind it. Soft watercolour, cosy picture-book style.`);
  }
  console.log(`jobs written to ${dir}${process.argv.includes("--frame") ? " and .media-work/_frame" : ""}`);
}

const toWebp = (src, dst, width, quality) =>
  sharp(src).resize({ width, withoutEnlargement: true }).webp({ quality }).toFile(dst);

function toMp3(src, dst) {
  const trim = "silenceremove=start_periods=1:start_threshold=-45dB";
  sh("ffmpeg", ["-y", "-loglevel", "error", "-i", src, "-af", `${trim},areverse,${trim},areverse,loudnorm=I=-16:TP=-1.5:LRA=11`, "-ar", "44100", "-ac", "1", "-b:a", "64k", dst]);
}
const duration = (f) => Number(sh("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).trim());
const plain = (t) => t.replace(/[\u064B-\u0652\u0670\u0640]/g, "").replace(/[^\p{L}\p{N}\s]/gu, "").replace(/[أإآ]/g, "ا").toLowerCase();

async function finish() {
  const s = story();
  const img = join(ROOT, "public/images", s.set, slug), aud = join(ROOT, "public/audio", s.set, slug);
  mkdirSync(img, { recursive: true });
  mkdirSync(aud, { recursive: true });
  const timings = { v: 1, ar: [], en: [] };
  const qa = [`# ${slug} narration QA\n\nWhisper's text has no tashkeel, so "ok" proves the words, not the vowels:\na person must still listen for vowels and case endings.\n`];
  for (let i = 0; i < s.scenes.length; i++) {
    const src = find(join(FLEET_OUT, slug, "images"), pad2(i), ["png", "jpg", "jpeg", "webp"]);
    if (src && s.set === "vegetables" && i === 0) await sharp(src).trim().resize({ height: 900 }).webp({ quality: 72 }).toFile(join(img, "01.webp"));
    else if (src) await toWebp(src, join(img, `${pad2(i)}.webp`), 1000, 68);
    else qa.push(`- MISSING image ${pad2(i)}`);
  }
  for (const lang of ["ar", "en"]) {
    const wavs = join(WORK, slug, `wav_${lang}`);
    mkdirSync(wavs, { recursive: true });
    for (let i = 0; i < s.scenes.length; i++) {
      const src = find(join(FLEET_OUT, slug, `tts_${lang}`), pad2(i), ["wav", "mp3"]);
      if (!src) { qa.push(`- MISSING ${lang} clip ${pad2(i)}`); continue; }
      const mp3 = join(aud, `${pad2(i)}_${lang}.mp3`);
      toMp3(src, mp3);
      sh("ffmpeg", ["-y", "-loglevel", "error", "-i", mp3, join(wavs, `${pad2(i)}.wav`)]);
    }
    const words = join(WORK, slug, `words_${lang}`);
    execFileSync("uv", ["run", "--project", WHISPER, "python", join(WHISPER, "align_whisper.py"), "--batch", wavs, words, "--lang", lang], { stdio: ["ignore", "ignore", "inherit"] });
    qa.push(`\n## ${lang}\n`);
    s.scenes.forEach((sc, i) => {
      const f = join(words, `${pad2(i)}.words.json`);
      const w = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : [];
      timings[lang][i] = w.map((x) => Math.round(x.start * 100) / 100);
      const said = plain(w.map((x) => x.text).join(" ")).split(/\s+/).filter(Boolean);
      const text = plain(lang === "ar" ? sc.ar : sc.en).split(/\s+/).filter(Boolean);
      const off = text.filter((t, k) => said[k] !== t);
      const mp3 = join(aud, `${pad2(i)}_${lang}.mp3`);
      const len = existsSync(mp3) ? duration(mp3).toFixed(1) : "?";
      qa.push(`- ${off.length || said.length !== text.length ? "CHECK" : "ok"} ${pad2(i)} (${len}s) text: ${text.join(" ")}\n  heard: ${said.join(" ")}`);
    });
  }
  write(join(aud, "timings.json"), JSON.stringify(timings));
  write(join(WORK, slug, "qa.md"), qa.join("\n") + "\n");
  console.log(`finished ${slug}; QA in .media-work/${slug}/qa.md`);
}

async function frame() {
  const dir = join(FLEET_OUT, "_frame"), out = join(ROOT, "public/images/storybook");
  mkdirSync(out, { recursive: true });
  for (const [name, width, quality] of [["frame", 1800, 72], ["page", 900, 72]]) {
    // ponytail: a hand-cropped <name>_crop (paper only, no desk) wins when present.
    const src = find(dir, `${name}_crop`, ["png", "jpg", "jpeg", "webp"]) ?? find(dir, name, ["png", "jpg", "jpeg", "webp"]);
    if (!src) {
      console.warn(`no fleet output for ${name} in ${dir} yet`);
      continue;
    }
    await toWebp(src, join(out, `${name}.webp`), width, quality);
  }
  console.log(`frame written to ${out}`);
}

async function spots() {
  const { spots: art, covers } = JSON.parse(readFileSync(join(ROOT, "scripts/assets/spot-art.json"), "utf8"));
  const dir = join(FLEET_OUT, "_spots"), out = join(ROOT, "public/images/spots");
  mkdirSync(out, { recursive: true });
  write(join(WORK, "_spots.json"), {
    name: "arabfingers_spots",
    title: "ArabFingers hub card art",
    kind: "aistudio_image",
    output_dir: dir,
    config: { accounts: [1, 3, 4, 6], aspect_ratio: "4:3", resolution: "2K", background: "Opaque" },
    items: Object.entries(art).map(([name, scene]) => ({ name, prompt: `${scene} ${STYLE} ${NO_TEXT}` })),
  });
  for (const name of Object.keys(art)) {
    const src = find(dir, name, ["png", "jpg", "jpeg", "webp"]);
    if (src) await toWebp(src, join(out, `${name}.webp`), 640, 66);
    else console.warn(`no fleet output for ${name} yet`);
  }
  // The vegetables' card: their own cut-outs in a row, on the card's paper colour.
  const heads = await Promise.all(
    ["cucumber", "tomato", "carrot", "aubergine", "peas"].map(async (v, i) => ({
      input: await sharp(join(ROOT, "public/images/vegetables", v, "01.webp")).resize({ width: 170, height: i === 2 ? 400 : 330, fit: "inside" }).toBuffer({ resolveWithObject: true }),
      i,
    })),
  );
  await sharp({ create: { width: 640, height: 480, channels: 3, background: "#f3ead3" } })
    .composite(heads.map(({ input, i }) => ({ input: input.data, left: Math.round(76 + i * 122 - input.info.width / 2), top: 450 - input.info.height })))
    .webp({ quality: 66 })
    .toFile(join(out, "vegetables.webp"));
  for (const [story, scene] of Object.entries(covers)) {
    const img = join(ROOT, "public/images/stories", story);
    await toWebp(join(img, `${pad2(scene - 1)}.webp`), join(img, "cover.webp"), 560, 60);
  }
}

const run = { jobs, finish, frame, spots }[cmd];
if (!run || (!["frame", "spots"].includes(cmd) && !slug)) {
  console.error("usage: story-media.mjs jobs|finish <slug> | frame | spots");
  process.exit(1);
}
await run();
