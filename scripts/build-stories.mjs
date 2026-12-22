#!/usr/bin/env node
/**
 * Builds the downloadable story PDFs into public/stories/.
 *
 *   node scripts/build-stories.mjs               the story PDFs
 *   node scripts/build-stories.mjs --vegetables  only the vegetable books, into public/vegetables/
 *
 * Same approach as scripts/build-worksheets.mjs: render HTML with headless
 * Chrome (the only thing on this machine that shapes Arabic correctly) and
 * print to PDF. The stories themselves are the original bilingual texts in
 * lib/stories.ts — one file per story.
 */

import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

import { bare } from "../lib/letterWords.ts";
import { stories } from "../lib/stories.ts";
import { VEGETABLE_TABS, vegetableTitleAr, vegetables } from "../lib/vegetables.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = join(ROOT, "public", "stories");
const SITE = "arabfingers.site";

const CHROME =
  ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser"]
    .map((b) => {
      try {
        return execFileSync("command", ["-v", b], { shell: "/bin/bash", encoding: "utf8" }).trim();
      } catch {
        return "";
      }
    })
    .find(Boolean) || "google-chrome";

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Same print stylesheet family as the worksheets: A4, ink-friendly, big type.
const CSS = `
  @page { size: A4; margin: 0; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: "Nunito", "Segoe UI", Arial, sans-serif; color: #26262b; }
  .ar { font-family: "Amiri", "Scheherazade New", "Traditional Arabic", serif; }
  .sheet { page-break-after: always; width: 210mm; height: 297mm; padding: 14mm 16mm;
    display: flex; flex-direction: column; position: relative; }
  .sheet:last-child { page-break-after: auto; }
  .kicker { display: flex; justify-content: space-between; font-size: 8.5pt; letter-spacing: .12em;
    text-transform: uppercase; color: #9a9aa2; border-bottom: 2px solid #efe9df; padding-bottom: 3mm; }
  .kicker .ar { text-transform: none; letter-spacing: 0; }
  .scene { display: flex; flex-direction: column; align-items: center; justify-content: center;
    flex: 1; text-align: center; gap: 8mm; }
  .emoji { font-size: 64pt; line-height: 1; }
  .scene .arline { font-size: 30pt; line-height: 1.9; max-width: 165mm; }
  .scene .translit { font-size: 12pt; color: #8a8a92; font-style: italic; }
  .scene .enline { font-size: 15pt; color: #55555c; max-width: 150mm; }
  .pageno { position: absolute; bottom: 8mm; left: 0; right: 0; text-align: center;
    font-size: 8.5pt; color: #b8b8bf; }
  .cover { justify-content: center; align-items: center; text-align: center; gap: 10mm;
    background: #fdf6ee; }
  .cover .emoji { font-size: 90pt; }
  .cover h1 { font-size: 34pt; line-height: 1.25; }
  .cover .artitle { font-size: 30pt; }
  .cover .ages { font-size: 12pt; color: #8a8a92; }
  .cover .brand { font-size: 10pt; letter-spacing: .18em; text-transform: uppercase; color: #b18a3d; }
  .moralpage { justify-content: center; align-items: center; text-align: center; gap: 10mm;
    background: #fdf6ee; }
  .moralpage .label { font-size: 9pt; letter-spacing: .18em; text-transform: uppercase; color: #b18a3d; }
  .moralpage .en { font-size: 19pt; max-width: 150mm; line-height: 1.6; }
  .moralpage .ar { font-size: 24pt; max-width: 160mm; line-height: 2; }
  .moralpage .cta { font-size: 10pt; color: #8a8a92; border: 1.5px dashed #d8c9a8; border-radius: 6mm;
    padding: 5mm 9mm; }
`;

function sheet(inner, pageNo, total) {
  return `<div class="sheet">${inner}<div class="pageno">${pageNo} / ${total} · arabfingers.site</div></div>`;
}

function storyHtml(story) {
  const total = story.scenes.length + 3; // cover + scenes + moral
  let n = 0;

  const cover = sheet(
    `
    <div class="kicker"><span>Arab Fingers · Original Stories</span>
      <span class="ar" dir="rtl">قَصَصٌ عَرَبِيَّةٌ أَصْلِيَّةٌ</span></div>
    <div class="cover">
      <div class="brand">Arab Fingers Stories</div>
      <div class="emoji">${story.emoji}</div>
      <h1>${esc(story.titleEn)}</h1>
      <h1 class="artitle ar" dir="rtl">${esc(story.titleAr)}</h1>
      <div class="ages">${esc(story.agesEn)} · ${esc(story.agesAr)}</div>
      <div class="cta" style="font-size:10pt;color:#8a8a92;">${esc(story.introEn)}</div>
    </div>
  `,
    ++n,
    total,
  );

  const sceneSheets = story.scenes.map((s) =>
    sheet(
      `
      <div class="kicker"><span>${esc(story.titleEn)}</span>
        <span class="ar" dir="rtl">${esc(story.titleAr)}</span></div>
      <div class="scene">
        <div class="emoji">${s.emoji}</div>
        <div class="arline ar" dir="rtl">${esc(s.ar)}</div>
        <div class="translit">${esc(s.translit)}</div>
        <div class="enline">${esc(s.en)}</div>
      </div>
    `,
      ++n,
      total,
    ),
  );

  const moral = sheet(
    `
    <div class="kicker"><span>${esc(story.titleEn)}</span>
      <span class="ar" dir="rtl">${esc(story.titleAr)}</span></div>
    <div class="moralpage">
      <div class="label">The lesson · الْعِبْرَة</div>
      <div class="en">${esc(story.moralEn)}</div>
      <div class="ar ar" dir="rtl">${esc(story.moralAr)}</div>
      <div class="cta">
        More free stories, worksheets and games — arabfingers.site/stories
      </div>
    </div>
  `,
    ++n,
    total,
  );

  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${esc(`${story.titleEn} (${bare(story.titleAr)}) — Arabic Story for Kids`)}</title><style>${CSS}</style></head>
<body>${cover}${sceneSheets.join("")}${moral}</body></html>`;
}

// A vegetable book: the character on a cover, then one painted page per tab.
// Noto Naskh Arabic is a system font here (see CLAUDE.md); the story PDFs
// above predate that and still ask for Amiri.
const VEG_CSS = `
  @page { size: A4; margin: 0; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: "Nunito", "Segoe UI", Arial, sans-serif; color: #26262b; }
  .ar { font-family: "Noto Naskh Arabic", serif; }
  .sheet { page-break-after: always; width: 210mm; height: 297mm; padding: 14mm 16mm 16mm;
    display: flex; flex-direction: column; position: relative; }
  .sheet:last-child { page-break-after: auto; }
  .kicker { display: flex; justify-content: space-between; font-size: 8.5pt; letter-spacing: .12em;
    text-transform: uppercase; color: #9a9aa2; border-bottom: 2px solid #efe4d2; padding-bottom: 3mm; }
  .kicker .ar { text-transform: none; letter-spacing: 0; font-size: 11pt; }
  .body { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
    gap: 6mm; text-align: center; }
  .art { width: 150mm; height: 112mm; object-fit: cover; border-radius: 3mm;
    box-shadow: 0 1mm 3mm rgba(60,40,10,.18); }
  .cutout { height: 120mm; object-fit: contain; }
  .tab { font-size: 9pt; letter-spacing: .14em; text-transform: uppercase; color: #0f766e; font-weight: 700; }
  .arline { font-size: 26pt; line-height: 1.9; max-width: 170mm; }
  .translit { font-size: 11.5pt; color: #8a8a92; font-style: italic; max-width: 165mm; }
  .enline { font-size: 14pt; color: #55555c; max-width: 160mm; line-height: 1.5; }
  .recipe { gap: 4mm; }
  .recipe .art { width: 128mm; height: 96mm; }
  .recipe .arline { font-size: 20pt; line-height: 1.75; }
  .tag { font-size: 11pt; color: #8a6a2f; border: 1.5px dashed #d8c9a8; border-radius: 4mm; padding: 2mm 6mm; }
  .note { font-size: 9pt; color: #77777f; max-width: 165mm; line-height: 1.5; }
  .title { font-size: 40pt; line-height: 1.5; }
  .titleen { font-size: 24pt; font-weight: 800; }
  .brand { font-size: 10pt; letter-spacing: .18em; text-transform: uppercase; color: #b18a3d; }
  .pageno { position: absolute; bottom: 8mm; left: 0; right: 0; text-align: center; font-size: 8.5pt; color: #b8b8bf; }
`;

// Chrome stores a WebP in a PDF uncompressed (about 6 MB a book), but passes a
// JPEG through as is. Chrome prints no page background, so the cut-out's
// transparency goes onto white, or it would sit in a cream box.
async function vegetableJpegs(tmp, v) {
  const paths = [];
  for (let i = 0; i < v.pages.length; i++) {
    const n = String(i + 1).padStart(2, "0");
    const out = join(tmp, `${v.slug}-${n}.jpg`);
    await sharp(join(ROOT, "public", "images", "vegetables", v.slug, `${n}.webp`))
      .flatten({ background: "#ffffff" })
      .jpeg({ quality: 80, mozjpeg: true })
      .toFile(out);
    paths.push(`file://${out}`);
  }
  return paths;
}

function vegetableHtml(v, jpegs) {
  const img = (i) => jpegs[i];
  const titleAr = vegetableTitleAr(v);
  const total = v.pages.length + 1;
  const kicker = `<div class="kicker"><span>Meet the vegetables · ${esc(v.nameEn)}</span><span class="ar" dir="rtl">تعرّف على الخضار</span></div>`;
  const lines = (s) => s.split("\n").map(esc).join("<br>");
  const cover = sheet(
    `${kicker}<div class="body">
      <div class="brand">Arab Fingers</div>
      <img class="cutout" src="${img(0)}" alt="">
      <div class="title ar" dir="rtl">تعرّف على ${esc(titleAr)}</div>
      <div class="titleen">Meet the ${esc(v.nameEn.toLowerCase())}</div>
      <div class="note">Read it, or hear it read aloud in Arabic and English: arabfingers.site/vegetables/${v.slug}</div>
    </div>`,
    1,
    total,
  );
  const pages = v.pages.map((p, i) => {
    const recipe = p.ar.includes("\n");
    return sheet(
      `${kicker}<div class="body${recipe ? " recipe" : ""}">
        <div class="tab">${esc(VEGETABLE_TABS[i].en)} · <span class="ar">${esc(VEGETABLE_TABS[i].ar)}</span></div>
        <img class="${i === 0 ? "cutout" : "art"}" src="${img(i)}" alt="">
        <div class="arline ar" dir="rtl">${lines(p.ar)}</div>
        <div class="translit">${lines(p.translit)}</div>
        <div class="enline">${lines(p.en)}</div>
        ${i === 0 && v.also.length ? `<div class="tag ar" dir="rtl">مِنْ أَسْمَائِي أَيْضًا: ${esc(v.also.join("، "))}</div>` : ""}
        ${recipe ? `<div class="note">For parents: a grown-up does the cutting, grating and heating. Check for allergies.<br><span class="ar" dir="rtl">للأهل: القطع والبشر والطبخ على الكبار، وانتبهوا للحساسية.</span></div>` : ""}
      </div>`,
      i + 2,
      total,
    );
  });
  return `<!DOCTYPE html><html lang="ar"><head><meta charset="utf-8"><title>${esc(`Meet the ${v.nameEn.toLowerCase()} (${titleAr}) — Arabic Picture Book for Kids`)}</title><style>${VEG_CSS}</style></head>
<body>${cover}${pages.join("")}</body></html>`;
}

function renderPdf(tmp, slug, html, outDir = OUT_DIR) {
  const htmlPath = join(tmp, `${slug}.html`);
  const pdfPath = join(outDir, `${slug}.pdf`);
  writeFileSync(htmlPath, html, "utf8");

  execFileSync(
    CHROME,
    [
      "--headless",
      "--disable-gpu",
      "--no-sandbox",
      "--no-pdf-header-footer",
      "--generate-pdf-document-outline",
      `--print-to-pdf=${pdfPath}`,
      "--virtual-time-budget=10000",
      "--allow-file-access-from-files",
      `file://${htmlPath}`,
    ],
    { stdio: ["ignore", "ignore", "pipe"] },
  );

  if (!existsSync(pdfPath)) throw new Error(`Chrome produced no PDF for ${slug}`);
  return statSync(pdfPath).size;
}

async function main() {
  const tmp = mkdtempSync(join(tmpdir(), "arabfingers-stories-"));
  if (process.argv.includes("--vegetables")) {
    const out = join(ROOT, "public", "vegetables");
    mkdirSync(out, { recursive: true });
    try {
      for (const v of vegetables) {
        const bytes = renderPdf(tmp, v.slug, vegetableHtml(v, await vegetableJpegs(tmp, v)), out);
        console.log(`  ✓ vegetables/${v.slug}.pdf  (${(bytes / 1024).toFixed(0)} KB)`);
      }
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
    return;
  }
  mkdirSync(OUT_DIR, { recursive: true });
  try {
    for (const story of stories) {
      const bytes = renderPdf(tmp, story.slug, storyHtml(story));
      console.log(`  ✓ stories/${story.slug}.pdf  (${(bytes / 1024).toFixed(0)} KB)`);
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
  console.log(`\nStories written to public/stories/`);
}

await main();
