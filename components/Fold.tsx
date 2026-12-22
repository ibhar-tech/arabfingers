import type { ReactNode } from "react";

/** One line that opens to its text. Plain <details>: no script, and the text is in the page for crawlers. */
export function Fold({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <details className="card-stock rounded-xl border border-ink/10 bg-white/5 group">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-2.5 font-semibold text-ink marker:hidden">
        {title}
        <span aria-hidden className="shrink-0 text-accent transition-transform group-open:rotate-45">+</span>
      </summary>
      <p className="px-4 pb-4 text-sm leading-relaxed text-ink/75">{children}</p>
    </details>
  );
}
