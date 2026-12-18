"use client";

// The painted-notebook reader for a story or a vegetable (designs: docs/
// superpowers/specs/2026-12-17-*-design.md). The scene list under it stays in
// the server HTML; this adds the paintings, page turns and narration.

import { AnimatePresence, motion, useReducedMotion, type TargetAndTransition, type Variants } from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Volume2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { activeWord, storyAudio, storyImage, storyTimingsUrl, wordStarts, type BookSet, type StoryTimings } from "@/lib/storyMedia";
import { createNarrator } from "./narrator";
import styles from "./StoryBook.module.css";

type Scene = { ar: string; translit: string; en: string };
type Lang = "ar" | "en";

type Props = {
  slug: string;
  locale: "en" | "ar";
  scenes: Scene[];
  titleAr: string;
  titleEn: string;
  /** The folder the pictures and clips sit in. */
  set?: BookSet;
  /** Index tabs on the notebook's edge, one per scene. */
  tabs?: string[];
  /** The first picture is a cut-out character that sways and can be tapped. */
  character?: string;
  /** A paper tag under the first page's text. */
  tag?: string;
  /** Where "next" leads from the last page. */
  next?: { href: string; label: string };
};

export function StoryBook({ slug, locale, scenes, titleAr, titleEn, set = "stories", tabs, character, tag, next }: Props) {
  const rtl = locale === "ar";
  const t = (en: string, ar: string) => (rtl ? ar : en);
  const reduced = useReducedMotion();
  const [page, setPage] = useState(0);
  // Every turn lays a new sheet. Keyed by page number instead, a sheet still
  // turning away was picked up again when the reader came back to it, and stayed blank.
  const [sheet, setSheet] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [lang, setLang] = useState<Lang>("ar");
  const [playing, setPlaying] = useState(false);
  const [word, setWord] = useState(-1);
  const [failed, setFailed] = useState(false);
  const [compact, setCompact] = useState(false);
  const timings = useRef<StoryTimings | null | undefined>(undefined);
  const raf = useRef(0);
  const book = useRef<HTMLElement>(null);
  const tablist = useRef<HTMLDivElement>(null);
  const nav = useRef<HTMLElement>(null);
  const turnedAt = useRef(0);
  const hadFocus = useRef(false);

  const audio = useRef<HTMLAudioElement | null>(null);
  const narrator = useRef<ReturnType<typeof createNarrator> | null>(null);

  const silence = useCallback(() => {
    narrator.current?.stop();
    cancelAnimationFrame(raf.current);
    audio.current = null;
    setPlaying(false);
    setWord(-1);
    setFailed(false);
  }, []);

  useEffect(() => silence, [silence]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const on = () => setCompact(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  // The next painting is fetched while this page is read.
  useEffect(() => {
    if (page + 1 < scenes.length) new Image().src = storyImage(slug, page + 1, set);
  }, [page, scenes.length, set, slug]);

  const open = useCallback(
    (target: number) => {
      if (target === page || target < 0 || target >= scenes.length) return;
      silence();
      setDir(target > page ? 1 : -1);
      setPage(target);
      setSheet((n) => n + 1);
      turnedAt.current = performance.now();
      hadFocus.current = !!book.current?.contains(document.activeElement);
      // A reader on the tabs keeps their place there while the page turns.
      if (tablist.current?.contains(document.activeElement)) (tablist.current.children[target] as HTMLElement).focus({ preventScroll: true });
    },
    [page, scenes.length, silence],
  );
  const turn = useCallback((step: 1 | -1) => open(page + step), [open, page]);

  // A turn can take away the control that had the focus (the last "next", the
  // character): the focus moves to the button that turns on from here.
  useEffect(() => {
    const at = document.activeElement;
    if (!hadFocus.current || (at !== document.body && !at?.matches(":disabled, [data-leaf] *"))) return;
    [...(nav.current?.querySelectorAll<HTMLElement>("a, button:not(:disabled)") ?? [])].at(-1)?.focus({ preventScroll: true });
  }, [page]);

  // Arrow keys follow the reading direction: ArrowLeft is "next" in Arabic.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el?.closest("input, textarea, select, [contenteditable]")) return;
      // Alt+Left is the browser's Back, Ctrl+arrows jump words: those keys are not ours.
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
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
      fetch(storyTimingsUrl(slug, set))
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
            if (audio.current !== el) return;
            silence();
            setFailed(true);
          }),
        stop: () => el.pause(),
        unload: () => {
          el.removeAttribute("src");
          el.load();
        },
      };
    });
    narrator.current.play(storyAudio(slug, page, lang, set));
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

  // `word` counts across the whole text; a recipe's lines each get their own row.
  const words = (text: string, on: boolean) => {
    let at = 0;
    const row = (line: string) =>
      line.split(/\s+/).map((w, k) => {
        const i = at++;
        return (
          <span key={i}>
            {k > 0 && " "}
            {on && i === word ? <mark className={styles.word}>{w}</mark> : w}
          </span>
        );
      });
    const lines = text.split("\n");
    return lines.length === 1 ? row(text) : lines.map((line, i) => <span key={line} className={i ? styles.step : styles.dish}>{row(line)}</span>);
  };
  const recipe = scene.ar.includes("\n");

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
      ref={book}
      aria-roledescription={t("book", "كتاب")}
      aria-label={label}
      className={styles.book}
      dir={rtl ? "rtl" : "ltr"}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
    >
      <div className={styles.spread}>
        {tabs && (
          <div
            ref={tablist}
            role="tablist"
            aria-label={t("Pages of the book", "صفحات الكتاب")}
            className={styles.tabs}
            onKeyDown={(e) => {
              const target = { ArrowDown: page + 1, ArrowUp: page - 1, Home: 0, End: scenes.length - 1 }[e.key];
              if (target === undefined) return;
              e.preventDefault();
              open(target);
            }}
          >
            {tabs.map((name, i) => (
              <button key={name} type="button" role="tab" id={`${slug}-tab-${i}`} aria-controls={`${slug}-page`} aria-selected={i === page} tabIndex={i === page ? 0 : -1} className={styles.tab} onClick={() => open(i)}>
                {name}
              </button>
            ))}
          </div>
        )}
        <div className={`${styles.page} ${styles.picture}`}>
          <AnimatePresence initial={false} custom={dir}>
            <motion.div key={sheet} data-leaf="picture" className={`${styles.leaf} ${styles.leafPicture}`} variants={flip("picture")} custom={dir} initial="initial" animate="animate" exit="exit">
              {character && page === 0 ? (
                <button
                  type="button"
                  className={styles.character}
                  aria-label={t(`Say hello to ${character}`, `سلّم على ${character}`)}
                  data-talking={playing || undefined}
                  onClick={(e) => {
                    e.currentTarget.firstElementChild?.animate?.(reduced ? [] : [{ translate: "0 0" }, { translate: "0 -9%" }, { translate: "0 0" }], { duration: 420, easing: "ease-out" });
                    if (!playing) listen();
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- as below */}
                  <img src={storyImage(slug, 0, set)} alt="" decoding="async" />
                </button>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element -- static WebP sized by the pipeline; no optimiser on Workers
                <img
                  src={storyImage(slug, page, set)}
                  alt={rtl ? scene.ar : scene.en}
                  width={1000}
                  height={750}
                  className={styles.art}
                  loading={page === 0 ? "eager" : "lazy"}
                  decoding="async"
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className={`${styles.page} ${styles.text}`} {...(tabs && { role: "tabpanel", id: `${slug}-page`, "aria-labelledby": `${slug}-tab-${page}` })}>
          <AnimatePresence initial={false} custom={dir}>
            <motion.div key={sheet} data-leaf="text" className={`${styles.leaf} ${styles.leafText} ${recipe ? styles.recipe : ""}`} variants={flip("text")} custom={dir} initial="initial" animate="animate" exit="exit">
              <p className={`${styles.arabic} font-arabic-display`} lang="ar" dir="rtl">
                {words(scene.ar, playing && lang === "ar")}
              </p>
              {/* A recipe has no room for it; the full text below the book has. */}
              {!recipe && (
                <p className={styles.translit} lang="ar-Latn" dir="ltr">
                  {scene.translit}
                </p>
              )}
              <p className={styles.english} lang="en" dir="ltr">
                {words(scene.en, playing && lang === "en")}
              </p>
              {tag && page === 0 && <p className={styles.tag}>{tag}</p>}
            </motion.div>
          </AnimatePresence>

          <div className={styles.controls}>
            <button type="button" className={styles.listen} onClick={listen}>
              {playing ? <Pause aria-hidden /> : <Volume2 aria-hidden />}
              {playing ? t("Stop", "إيقاف") : failed ? t("Try again", "حاول مرة أخرى") : t("Listen", "استمع")}
            </button>
            <div className={styles.langs} role="group" aria-label={t("Narration language", "لغة القراءة")}>
              {(["ar", "en"] as const).map((l) => (
                <button key={l} type="button" className={styles.lang} aria-pressed={lang === l} onClick={() => chooseLang(l)} lang={l}>
                  {l === "ar" ? "عربي" : "English"}
                </button>
              ))}
            </div>
          </div>
          <p role="status" className="sr-only">
            {failed && t("Sorry, we couldn't play the sound. Try again.", "عذراً، لم نستطع تشغيل الصوت. جرّب مرة أخرى.")}
          </p>
        </div>
      </div>

      <nav ref={nav} className={styles.nav} aria-label={tabs ? t("Turn the page", "تقليب الصفحات") : t("Story pages", "صفحات القصة")}>
        <button type="button" className={styles.turn} onClick={() => turn(-1)} disabled={page === 0} aria-label={t("Previous page", "الصفحة السابقة")}>
          {rtl ? <ChevronRight aria-hidden /> : <ChevronLeft aria-hidden />}
        </button>
        <p className={styles.counter} aria-live="polite" dir="ltr">
          {page + 1} / {scenes.length}
        </p>
        {next && page === scenes.length - 1 ? (
          // It takes the place of "next page": the second half of a double tap must not leave the book.
          <Link href={next.href} className={styles.turn} aria-label={next.label} onClick={(e) => performance.now() - turnedAt.current < 700 && e.preventDefault()}>
            {rtl ? <ChevronLeft aria-hidden /> : <ChevronRight aria-hidden />}
          </Link>
        ) : (
          <button type="button" className={styles.turn} onClick={() => turn(1)} disabled={page === scenes.length - 1} aria-label={t("Next page", "الصفحة التالية")}>
            {rtl ? <ChevronLeft aria-hidden /> : <ChevronRight aria-hidden />}
          </button>
        )}
      </nav>
    </section>
  );
}
