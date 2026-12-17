"use client";

// The painted-notebook reader for a story (design: docs/superpowers/specs/
// 2026-12-17-storybook-redesign-design.md). The scene list under it stays in
// the server HTML; this adds the paintings, page turns and narration.

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Volume2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { activeWord, storyAudio, storyImage, storyTimingsUrl, wordStarts, type StoryTimings } from "@/lib/storyMedia";
import { createNarrator } from "./narrator";
import styles from "./StoryBook.module.css";

type Scene = { ar: string; translit: string; en: string };
type Lang = "ar" | "en";

export function StoryBook({ slug, locale, scenes, titleAr, titleEn }: { slug: string; locale: "en" | "ar"; scenes: Scene[]; titleAr: string; titleEn: string }) {
  const rtl = locale === "ar";
  const t = (en: string, ar: string) => (rtl ? ar : en);
  const reduced = useReducedMotion();
  const [page, setPage] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [lang, setLang] = useState<Lang>("ar");
  const [playing, setPlaying] = useState(false);
  const [word, setWord] = useState(-1);
  const [compact, setCompact] = useState(false);
  const timings = useRef<StoryTimings | null>(null);
  const raf = useRef(0);

  const audio = useRef<HTMLAudioElement | null>(null);
  const narrator = useRef<ReturnType<typeof createNarrator> | null>(null);

  const silence = useCallback(() => {
    narrator.current?.stop();
    cancelAnimationFrame(raf.current);
    audio.current = null;
    setPlaying(false);
    setWord(-1);
  }, []);

  useEffect(() => silence, [silence]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const on = () => setCompact(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  // The next painting is fetched while this page is read.
  useEffect(() => {
    if (page + 1 < scenes.length) new Image().src = storyImage(slug, page + 1);
  }, [page, scenes.length, slug]);

  const turn = useCallback(
    (step: 1 | -1) => {
      const next = page + step;
      if (next < 0 || next >= scenes.length) return;
      silence();
      setDir(step);
      setPage(next);
    },
    [page, scenes.length, silence],
  );

  // Arrow keys follow the reading direction: ArrowLeft is "next" in Arabic.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el?.closest("input, textarea, select, [contenteditable]")) return;
      if (e.key === "ArrowRight") turn(rtl ? -1 : 1);
      if (e.key === "ArrowLeft") turn(rtl ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [rtl, turn]);

  const swipeX = useRef<number | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if (compact) swipeX.current = e.clientX;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (swipeX.current === null) return;
    const dx = e.clientX - swipeX.current;
    swipeX.current = null;
    if (Math.abs(dx) > 60) turn((dx < 0) !== rtl ? 1 : -1);
  };

  const scene = scenes[page];
  const spoken = lang === "ar" ? scene.ar : scene.en;

  async function listen() {
    if (playing) return silence();
    if (!timings.current) {
      timings.current = await fetch(storyTimingsUrl(slug))
        .then((r) => (r.ok ? (r.json() as Promise<StoryTimings>) : null))
        .catch(() => null);
    }
    // Built on first use (in a handler, never during render).
    narrator.current ??= createNarrator((src) => {
      const el = new Audio(src);
      audio.current = el;
      return {
        play: () => void el.play().catch(() => setPlaying(false)),
        stop: () => el.pause(),
        unload: () => {
          el.removeAttribute("src");
          el.load();
        },
      };
    });
    narrator.current.play(storyAudio(slug, page, lang));
    const a = audio.current;
    if (!a) return;
    setPlaying(true);
    const tick = () => {
      if (!a.paused && Number.isFinite(a.duration)) {
        setWord(activeWord(wordStarts(spoken, timings.current?.[lang][page], a.duration), a.currentTime));
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    a.addEventListener("ended", silence, { once: true });
  }

  const chooseLang = (l: Lang) => {
    if (l === lang) return;
    silence();
    setLang(l);
  };

  const words = (text: string, on: boolean) =>
    text.split(/\s+/).map((w, k) => (
      <span key={k}>
        {k > 0 && " "}
        {on && k === word ? <mark className={styles.word}>{w}</mark> : w}
      </span>
    ));

  // Next turns the text page over the spine; back turns the picture page.
  // In Arabic the spread is mirrored, so each leaf turns the other way.
  const flip = (side: "text" | "picture") => {
    if (reduced || compact) return { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0, transition: { duration: 0.15 } } };
    const turning = (side === "text") === (dir === 1);
    const sign = (side === "text" ? -1 : 1) * (rtl ? -1 : 1);
    return {
      initial: { opacity: turning ? 1 : 0 },
      animate: { opacity: 1, rotateY: 0 },
      exit: turning ? { rotateY: sign * 180, transition: { duration: 0.55, ease: [0.4, 0, 0.2, 1] as const } } : { opacity: 0, transition: { duration: 0.2, delay: 0.3 } },
    };
  };

  const label = rtl ? titleAr : titleEn;

  return (
    <section
      aria-roledescription={t("book", "كتاب")}
      aria-label={label}
      className={styles.book}
      dir={rtl ? "rtl" : "ltr"}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
    >
      <div className={styles.spread}>
        <div className={`${styles.page} ${styles.picture}`}>
          <AnimatePresence initial={false} custom={dir}>
            <motion.div key={page} className={`${styles.leaf} ${styles.leafPicture}`} {...flip("picture")}>
              {/* eslint-disable-next-line @next/next/no-img-element -- static WebP sized by the pipeline; no optimiser on Workers */}
              <img
                src={storyImage(slug, page)}
                alt={rtl ? scene.ar : scene.en}
                width={1000}
                height={750}
                className={styles.art}
                loading={page === 0 ? "eager" : "lazy"}
                decoding="async"
              />
            </motion.div>
          </AnimatePresence>
        </div>

        <div className={`${styles.page} ${styles.text}`}>
          <AnimatePresence initial={false} custom={dir}>
            <motion.div key={page} className={`${styles.leaf} ${styles.leafText}`} {...flip("text")}>
              <p className={`${styles.arabic} font-arabic-display`} lang="ar" dir="rtl">
                {words(scene.ar, playing && lang === "ar")}
              </p>
              <p className={styles.translit} lang="ar-Latn" dir="ltr">
                {scene.translit}
              </p>
              <p className={styles.english} lang="en" dir="ltr">
                {words(scene.en, playing && lang === "en")}
              </p>
            </motion.div>
          </AnimatePresence>

          <div className={styles.controls}>
            <button type="button" className={styles.listen} onClick={listen} aria-pressed={playing}>
              {playing ? <Pause aria-hidden /> : <Volume2 aria-hidden />}
              {playing ? t("Stop", "إيقاف") : t("Listen", "استمع")}
            </button>
            <div className={styles.langs} role="group" aria-label={t("Narration language", "لغة القراءة")}>
              {(["ar", "en"] as const).map((l) => (
                <button key={l} type="button" className={styles.lang} aria-pressed={lang === l} onClick={() => chooseLang(l)} lang={l}>
                  {l === "ar" ? "عربي" : "English"}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <nav className={styles.nav} aria-label={t("Story pages", "صفحات القصة")}>
        <button type="button" className={styles.turn} onClick={() => turn(-1)} disabled={page === 0} aria-label={t("Previous page", "الصفحة السابقة")}>
          {rtl ? <ChevronRight aria-hidden /> : <ChevronLeft aria-hidden />}
        </button>
        <p className={styles.counter} aria-live="polite" dir="ltr">
          {page + 1} / {scenes.length}
        </p>
        <button type="button" className={styles.turn} onClick={() => turn(1)} disabled={page === scenes.length - 1} aria-label={t("Next page", "الصفحة التالية")}>
          {rtl ? <ChevronLeft aria-hidden /> : <ChevronRight aria-hidden />}
        </button>
      </nav>
    </section>
  );
}
