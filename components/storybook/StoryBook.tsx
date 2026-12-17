"use client";

// The painted-notebook reader for a story (design: docs/superpowers/specs/
// 2026-12-17-storybook-redesign-design.md). The scene list under it stays in
// the server HTML; this adds the paintings, page turns and narration.

import { AnimatePresence, motion, useReducedMotion, type TargetAndTransition, type Variants } from "framer-motion";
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
  const timings = useRef<StoryTimings | null | undefined>(undefined);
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
    const mq = window.matchMedia("(max-width: 899px)");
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

  // play() must run inside the tap itself (Safari refuses audio started after
  // an await), so the word timings load alongside and join in when they arrive.
  function listen() {
    if (playing) return silence();
    if (timings.current === undefined) {
      fetch(storyTimingsUrl(slug))
        .then((r) => (r.ok ? (r.json() as Promise<StoryTimings>) : null))
        .catch(() => null)
        .then((v) => {
          timings.current = v;
        });
    }
    // Built on first use (in a handler, never during render).
    narrator.current ??= createNarrator((src) => {
      const el = new Audio(src);
      audio.current = el;
      return {
        play: () =>
          void el.play().catch(() => {
            if (audio.current === el) silence();
          }),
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
    cancelAnimationFrame(raf.current);
    const tick = () => {
      // undefined = still loading: no highlight yet. null = failed: spaced evenly.
      if (!a.paused && Number.isFinite(a.duration) && timings.current !== undefined) {
        setWord(activeWord(wordStarts(spoken, timings.current?.[lang]?.[page], a.duration), a.currentTime));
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

  // Next turns the text page over the spine; back turns the picture page. In
  // Arabic the spread is mirrored, so each leaf turns the other way. These are
  // functions of `custom` because a leaf on its way out keeps its old props:
  // only AnimatePresence's custom tells it which way the reader went.
  const flip = (side: "text" | "picture"): Variants => {
    if (reduced || compact) return { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0, transition: { duration: 0.15 } } };
    const turns = (d: number) => (side === "text") === (d === 1);
    const angle = (side === "text" ? -180 : 180) * (rtl ? -1 : 1);
    const now = { duration: 0 };
    return {
      initial: (d: number) => ({ opacity: turns(d) ? 1 : 0 }),
      // The facing page changes while the turning sheet covers it.
      animate: (d: number) => ({ opacity: 1, transition: turns(d) ? now : { duration: 0.15, delay: 0.45 } }),
      exit: (d: number): TargetAndTransition =>
        turns(d)
          ? {
              rotateY: angle,
              // --paper shows the sheet itself (StoryBook.module.css). Typed
              // loosely: framer animates CSS variables but its types omit them.
              ...({ "--paper": 1 } as object),
              zIndex: 3,
              transformPerspective: 2200,
              transition: { default: now, rotateY: { duration: 0.7, ease: [0.45, 0, 0.25, 1] } },
            }
          : { opacity: 0, transition: { duration: 0.15, delay: 0.45 } },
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
            <motion.div key={page} data-leaf="picture" className={`${styles.leaf} ${styles.leafPicture}`} variants={flip("picture")} custom={dir} initial="initial" animate="animate" exit="exit">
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
            <motion.div key={page} data-leaf="text" className={`${styles.leaf} ${styles.leafText}`} variants={flip("text")} custom={dir} initial="initial" animate="animate" exit="exit">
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
