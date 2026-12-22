"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import confetti from "canvas-confetti";
import { RotateCcw, Volume2 } from "lucide-react";
import { arabicLetters } from "@/lib/arabicMap";
import { playLetterSound, primeLetterSounds } from "@/lib/letterSounds";
import { aloneForm } from "@/lib/letterWords";
import { award, getProgress } from "@/lib/progress";
import { isTraceComplete, traceCoverage, TRACE_DONE_AT } from "@/lib/games/scoring";
import { drawWithLetterFont, letterFont, letterInk } from "@/lib/games/letterFont";
import { traceStart } from "@/lib/games/traceStart";
import { useAppStore } from "@/store/useAppStore";

/**
 * Trace-the-letter game. One glyph at a time as a dotted outline; the child draws
 * over it with a finger and earns a star at ~70% coverage.
 *
 * The canvas mechanics (device-pixel backing store, the ink-bounds anchor that keeps
 * outline/mask/scoring aligned, and the sampled coverage mask) are the same proven
 * approach as the colouring sheet — this is the tracing variant: one pen, one brush
 * as wide as the letter's stroke, and a dot where the pen starts, so it reads as
 * writing practice rather than free colouring.
 */

const PEN = "#10a39a"; // qalam teal — high contrast on the cream canvas

export default function TraceClient() {
  const params = useParams();
  const locale = (params?.locale as string) || "en";
  const isAr = locale === "ar";

  const stageRef = useRef<HTMLDivElement>(null);
  const paintRef = useRef<HTMLCanvasElement>(null);
  const outlineRef = useRef<HTMLCanvasElement>(null);

  const [size, setSize] = useState({ width: 0, height: 0 });
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const [traced, setTraced] = useState<string[]>([]);
  const [start, setStart] = useState<{ x: number; y: number } | null>(null);
  const [started, setStarted] = useState(false);

  /* Pointer state lives in a ref: startDrawing sets it and calls draw() in the same
     tick, where a state value would still read the previous `false`. */
  const drawing = useRef(false);
  /** Alpha-channel byte offsets for pixels inside the glyph, sampled once per letter. */
  const maskOffsets = useRef<Int32Array>(new Int32Array(0));
  /** The background, sampled like the glyph. Painting it counts against you. */
  const maskOutside = useRef<Int32Array>(new Int32Array(0));
  const anchor = useRef({ x: 0, y: 0, font: 0 });

  const letter = arabicLetters[index];
  const shape = aloneForm(letter.ar);

  // The parent-panel Sound toggle must reach the games too, not just /play.
  // Imperative read: no re-render, and callbacks always see the current value.
  const soundEnabled = () => useAppStore.getState().soundEnabled;

  useEffect(() => {
    primeLetterSounds();
    setTraced(getProgress().traced);
  }, []);

  // ---------------------------------------------------------------- geometry

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => setSize({ width: stage.clientWidth, height: stage.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const glyph = useMemo(() => {
    const { width, height } = size;
    const top = height < 480 ? 16 : 72; // on a phone's side, the letter goes between the corner buttons
    const bottom = height - 120;
    return {
      band: Math.max(120, bottom - top),
      cx: width / 2,
      bandCenter: (top + bottom) / 2,
    };
  }, [size]);

  const fitCanvas = useCallback((canvas: HTMLCanvasElement | null, width: number, height: number) => {
    if (!canvas || width === 0) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }, []);

  // ------------------------------------------------------------------ layers

  const clearPaint = useCallback(() => {
    const canvas = paintRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
    setProgress(0);
    setStarted(false);
  }, []);

  useEffect(() => {
    if (size.width === 0) return;

    const ctx = fitCanvas(outlineRef.current, size.width, size.height);
    fitCanvas(paintRef.current, size.width, size.height);
    if (!ctx) return;

    const render = () => {
      ctx.clearRect(0, 0, size.width, size.height);
      ctx.textAlign = "center";

      // Fit the ink, not the font size, so each letter fills the sheet. The last two
      // caps keep Alef, a single line, in proportion with the others.
      const ink = letterInk(shape);
      const font = Math.min(
        (size.width * 0.84) / ink.width,
        (glyph.band * 0.92) / ink.height,
        glyph.band * 1.2,
        size.width * 1.3,
      );
      const x = glyph.cx + (ink.left - ink.width / 2) * font;
      const y = glyph.bandCenter + (ink.top - ink.height / 2) * font;
      anchor.current = { x, y, font };

      // The road to follow: a soft body between two dotted edges.
      ctx.font = letterFont(font);
      ctx.fillStyle = "rgba(42, 29, 78, 0.09)";
      ctx.fillText(shape, x, y);
      ctx.lineWidth = Math.max(3, font * 0.011);
      ctx.strokeStyle = "rgba(42, 29, 78, 0.6)";
      ctx.lineCap = "round";
      ctx.setLineDash([0, ctx.lineWidth * 2.3]);
      ctx.strokeText(shape, x, y);
      ctx.setLineDash([]);

      const [right, down] = traceStart[letter.ar];
      setStart({ x: x + right * font, y: y + down * font });

      buildMask();
    };

    const buildMask = () => {
      const off = document.createElement("canvas");
      off.width = size.width;
      off.height = size.height;
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx) return;

      octx.font = letterFont(anchor.current.font);
      octx.textAlign = "center";
      octx.fillStyle = "#000";
      octx.fillText(shape, anchor.current.x, anchor.current.y);

      const data = octx.getImageData(0, 0, off.width, off.height).data;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const inside: number[] = [];
      const outside: number[] = [];
      const step = Math.max(2, Math.round(Math.sqrt((off.width * off.height) / 10000)));
      for (let py = 0; py < off.height; py += step) {
        for (let px = 0; px < off.width; px += step) {
          const dx = Math.round(px * dpr);
          const dy = Math.round(py * dpr);
          const offset = (dy * Math.round(size.width * dpr) + dx) * 4 + 3;
          if (data[(py * off.width + px) * 4 + 3] > 128) inside.push(offset);
          else outside.push(offset);
        }
      }
      maskOffsets.current = Int32Array.from(inside);
      // Sampled at the same step as the glyph, so the two coverages are directly
      // comparable and the background can be subtracted from the score.
      maskOutside.current = Int32Array.from(outside);
    };

    return drawWithLetterFont(shape, render);
  }, [letter.ar, shape, size, glyph, fitCanvas]);

  useEffect(() => {
    clearPaint();
    setDone(false);
  }, [index, size, clearPaint]);

  // ----------------------------------------------------------------- scoring

  const score = useCallback(() => {
    const canvas = paintRef.current;
    const ctx = canvas?.getContext("2d", { willReadFrequently: true });
    const offsets = maskOffsets.current;
    if (!canvas || !ctx || offsets.length === 0) return;

    let painted = 0;
    let spilled = 0;
    const outsideOffsets = maskOutside.current;
    try {
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      for (let i = 0; i < offsets.length; i++) {
        if (data[offsets[i]] > 12) painted++;
      }
      for (let i = 0; i < outsideOffsets.length; i++) {
        if (data[outsideOffsets[i]] > 12) spilled++;
      }
    } catch {
      return;
    }

    const ratio = traceCoverage({
      paintedInside: painted,
      insideTotal: offsets.length,
      paintedOutside: spilled,
      outsideTotal: outsideOffsets.length,
    });
    setProgress(ratio);
    if (!isTraceComplete(ratio) || done) return;

    setDone(true);
    confetti({ particleCount: 160, spread: 75, origin: { y: 0.6 }, colors: [PEN, "#ffb22e", "#ff5da2"] });
    if (soundEnabled()) playLetterSound(letter.soundId);
    setTraced(award("traced", letter.ar).traced);
  }, [done, letter.ar, letter.soundId]);

  // ---------------------------------------------------------------- painting

  const pointAt = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  const paintAt = (x: number, y: number, continuous: boolean) => {
    const ctx = paintRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.globalCompositeOperation = "source-over";
    // About as wide as the letter's own stroke, so one careful pass fills it.
    ctx.lineWidth = Math.max(20, anchor.current.font * 0.1);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = PEN;
    if (continuous) {
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, ctx.lineWidth / 2, 0, Math.PI * 2);
      ctx.fillStyle = PEN;
      ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const onPointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    // Capture keeps the stroke tracking a finger that slides off the canvas. It can
    // throw for an already-released pointer; a failed capture must not abort the stroke.
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // draw anyway
    }
    drawing.current = true;
    setStarted(true);
    const { x, y } = pointAt(event);
    paintAt(x, y, false);
  };

  const onPointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const { x, y } = pointAt(event);
    paintAt(x, y, true);
  };

  const onPointerUp = () => {
    if (!drawing.current) return;
    drawing.current = false;
    paintRef.current?.getContext("2d")?.beginPath();
    score();
  };

  // ------------------------------------------------------------------- letter

  const goTo = (delta: number) => {
    const next = (index + delta + arabicLetters.length) % arabicLetters.length;
    setIndex(next);
    if (soundEnabled()) playLetterSound(arabicLetters[next].soundId);
  };

  return (
    <div
      ref={stageRef}
      dir={isAr ? "rtl" : "ltr"}
      className="relative h-[calc(100dvh-var(--header-h))] w-full select-none overflow-hidden bg-canvas touch-none"
    >
      {/* Paper grain */}
      <div className="pointer-events-none absolute inset-0 opacity-70">
        <div className="absolute -start-16 -top-10 h-72 w-72 rounded-full bg-qalam/15 blur-[90px]" />
        <div className="absolute -end-16 top-1/3 h-80 w-80 rounded-full bg-saffron/15 blur-[100px]" />
      </div>

      {/* Top bar */}
      <div className="absolute inset-x-0 top-0 z-30 flex items-start justify-between gap-2 p-3">
        <div className="card-stock flex items-center gap-2 px-3 py-2">
          <span data-testid="trace-letter" className="font-arabic-display text-2xl leading-none text-ink">{letter.ar}</span>
          <span className="text-sm font-extrabold text-ink/70">{isAr ? letter.arName : letter.enName}</span>
          <button
            type="button"
            onClick={() => {
              if (soundEnabled()) playLetterSound(letter.soundId);
            }}
            aria-label={isAr ? "استمع للحرف" : "Hear the letter"}
            className="ms-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink/70 transition hover:bg-saffron-soft hover:text-ink"
          >
            <Volume2 className="h-5 w-5" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="card-stock hidden items-center gap-1.5 px-3 py-2 text-sm font-extrabold text-ink/70 sm:flex">
            ⭐ {traced.length}/{arabicLetters.length}
          </div>
          <button
            type="button"
            onClick={clearPaint}
            className="card-stock flex min-h-11 items-center gap-1.5 px-3 py-2 text-sm font-extrabold text-ink transition hover:bg-saffron-soft"
          >
            <RotateCcw className="h-4 w-4" />
            {isAr ? "مسح" : "Clear"}
          </button>
        </div>
      </div>

      {/* Sheet */}
      <canvas
        ref={paintRef}
        className="absolute inset-0 z-10 touch-none"
        style={{ cursor: "crosshair" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={onPointerUp}
      />
      <canvas ref={outlineRef} className="pointer-events-none absolute inset-0 z-20" />

      {/* The dot where the pen starts. The line under the sheet names it, so no words cover the letter. */}
      {start && !started && !done && (
        <div
          data-testid="trace-start"
          className="pointer-events-none absolute z-20 h-6 w-6 -translate-x-1/2 -translate-y-1/2"
          style={{ left: start.x, top: start.y }}
        >
          <span className="cue-ping absolute inset-0 rounded-full bg-qalam" />
          <span className="absolute inset-0 rounded-full border-[3px] border-white bg-qalam" />
        </div>
      )}

      {/* Controls */}
      <div className="absolute inset-x-0 bottom-0 z-30 flex flex-col items-center gap-3 px-3 pb-5">
        <div className="h-2.5 w-48 overflow-hidden rounded-full border-2 border-ink/15 bg-white/70">
          <div
            data-testid="trace-progress-fill"
            className="h-full rounded-full bg-qalam transition-[width] duration-200"
            style={{ width: `${Math.min(100, (progress / TRACE_DONE_AT) * 100)}%` }}
          />
        </div>

        <div className="flex w-full max-w-md items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => goTo(-1)}
            aria-label={isAr ? "الحرف السابق" : "Previous letter"}
            className="btn-chunky rounded-full px-5 py-2.5 text-lg"
          >
            {isAr ? "→" : "←"}
          </button>
          <p className="text-center text-xs font-extrabold text-ink/70">
            {isAr ? "ابدأ من النقطة الخضراء وتتبّع الحرف" : "Start at the green dot and trace the letter"}
          </p>
          <button
            type="button"
            onClick={() => goTo(1)}
            aria-label={isAr ? "الحرف التالي" : "Next letter"}
            className="btn-chunky rounded-full px-5 py-2.5 text-lg"
          >
            {isAr ? "←" : "→"}
          </button>
        </div>
      </div>

      {/* Reward */}
      {done && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-ink/45 px-4 backdrop-blur-sm">
          <div className="card-stock card-stock-saffron w-full max-w-sm p-7 text-center">
            <div className="mascot-bob text-6xl">🌟</div>
            <h2 className="mt-3 font-display text-2xl font-extrabold text-ink">{isAr ? "أحسنت!" : "Great job!"}</h2>
            <p className="mt-1 text-sm font-semibold text-ink/70">
              {isAr
                ? `تتبّعت حرف ال${letter.arName}. عندك ${traced.length} من ${arabicLetters.length} نجمة.`
                : `You traced ${letter.enName}. That is ${traced.length} of ${arabicLetters.length} stars.`}
            </p>
            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => {
                  clearPaint();
                  setDone(false);
                }}
                className="btn-chunky btn-chunky-ghost flex-1 rounded-full px-4 py-2.5 text-sm"
              >
                {isAr ? "مرة أخرى" : "Again"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setDone(false);
                  goTo(1);
                }}
                className="btn-chunky flex-1 rounded-full px-4 py-2.5 text-sm"
              >
                {isAr ? "الحرف التالي" : "Next letter"}
              </button>
            </div>
            <Link
              href={`/${locale}/games`}
              className="mt-4 inline-block text-xs font-bold text-ink/70 underline hover:text-ink"
            >
              {isAr ? "كل الألعاب" : "All games"}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
