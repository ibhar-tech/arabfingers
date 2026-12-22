import { Fold } from "@/components/Fold";

type FaqItem = { q: string; a: string };

/**
 * Visible Q&A (native <details>, no JS, fully in the DOM for crawlers) plus
 * FAQPage JSON-LD. Targets the long-tail question queries a page already ranks
 * for, to win "People also ask" / featured snippets. Answers must be plain text.
 */
export function FaqSection({
  title,
  items,
  locale,
}: {
  title: string;
  items: FaqItem[];
  locale: string;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((it) => ({
      "@type": "Question",
      name: it.q,
      acceptedAnswer: { "@type": "Answer", text: it.a },
    })),
  };

  return (
    <section className="mb-10" dir={locale === "ar" ? "rtl" : "ltr"}>
      <h2 className="text-xl font-semibold text-ink mb-4">{title}</h2>
      <div className="space-y-2">
        {items.map((it) => (
          <Fold key={it.q} title={<span>{it.q}</span>}>{it.a}</Fold>
        ))}
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </section>
  );
}
