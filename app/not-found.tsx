import Link from "next/link";

/**
 * Exported as /404.html, for unknown addresses outside /en and /ar (those have
 * their own, see [locale]/404). One file answers every such address, so it cannot
 * read the path to pick a language: it is in English and always offers Arabic.
 */
export default function RootNotFound() {
  return (
    <div dir="ltr" className="theme-warm flex min-h-dvh flex-col items-center justify-center px-5 py-16 text-center">
      <span className="breathe font-arabic-display text-8xl text-ink/15" aria-hidden>ا</span>
      <h1 className="mt-2 font-display text-3xl font-extrabold text-ink sm:text-4xl">Page not found</h1>
      <p className="mt-3 max-w-md text-[15px] font-semibold leading-relaxed text-ink/70">
        The link may have changed or the page was removed. Try one of these instead:
      </p>
      <nav aria-label="Helpful links" className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link href="/en" className="btn-chunky text-sm">Home</Link>
        <Link href="/ar" lang="ar" className="btn-chunky btn-chunky-ghost text-sm">العربية</Link>
      </nav>
    </div>
  );
}
