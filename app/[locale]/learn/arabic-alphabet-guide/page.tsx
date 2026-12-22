import type { Metadata } from "next";
import { RelatedArticles } from "@/components/RelatedArticles";
import { getRelatedArticles } from "@/lib/related";
import Link from "next/link";
import Image from "next/image";
import { PageLayout } from "@/components/PageLayout";
import { ReadingAds } from "@/components/ReadingAds";
import { ArticleMeta } from "@/components/ArticleMeta";
import { InteractiveAlphabet } from "@/components/InteractiveAlphabet";
import { FaqSection } from "@/components/FaqSection";
import { isLocale } from "@/lib/locales";
import { generatePageMetadata } from "@/lib/seo";
import { letterGuide } from "@/lib/letterGuide";
import { LetterCard } from "@/components/illustrations/LetterCard";
import { setRequestLocale } from "next-intl/server";

// Targets the large GSC question cluster: "how many letters in the arabic
// alphabet" (15+ variants), "first letter of arabic alphabet", "what is the
// arabic alphabet called", "does arabic have an alphabet", RTL questions.
const alphabetFaqEn = [
  { q: "How many letters are in the Arabic alphabet?", a: "The Arabic alphabet has 28 letters. They are written from right to left, and each letter represents a consonant or a long vowel. Short vowels are shown with small marks above or below the letters." },
  { q: "What is the first letter of the Arabic alphabet?", a: "The first letter is Alef (ا). It is a tall, single vertical stroke and is usually the first letter children learn because of its simple shape." },
  { q: "Is the Arabic alphabet written right to left?", a: "Yes. Arabic is written and read from right to left, the opposite of English. Numbers, however, are written left to right." },
  { q: "Do Arabic letters change shape?", a: "Yes. Most Arabic letters have up to four forms depending on their position in a word — isolated, beginning, middle, and end. Children first learn the isolated form, which is the shape shown in this guide." },
  { q: "What is the Arabic alphabet called?", a: "It is called the Arabic abjad (أبجدية). The word abjad comes from the first few letters, similar to how alphabet comes from alpha and beta." },
  { q: "How is the Arabic alphabet different from the English alphabet?", a: "Arabic has 28 letters to English's 26, is written right to left, has no capital and lowercase versions, and joins letters in a cursive style where shapes change by position. Several Arabic sounds also have no English equivalent." },
  { q: "What is the best age to start teaching a child the Arabic alphabet?", a: "Exposure can start as early as age 2 to 3 through sounds, songs, and play. Formal letter recognition usually clicks between 3 and 6. The key at any age is short, playful, repeated sessions rather than long drills." },
  { q: "How long does it take a child to learn the Arabic alphabet?", a: "With a few minutes of playful practice most days, many children recognize all 28 letters within a few weeks to a few months. Writing them neatly takes longer and comes after recognition." },
];

const alphabetFaqAr = [
  { q: "كم عدد حروف الأبجدية العربية؟", a: "تتكوّن الأبجدية العربية من 28 حرفاً، تُكتب من اليمين إلى اليسار، ويمثّل كل حرف صوتاً ساكناً أو حرف مدّ. أمّا الحركات القصيرة فتُكتب علامات صغيرة فوق الحرف أو تحته." },
  { q: "ما هو أول حرف في الأبجدية العربية؟", a: "أول حرف هو الألف (ا)، وهو خطّ عمودي بسيط، وعادةً يكون أول حرف يتعلّمه الأطفال لسهولة شكله." },
  { q: "هل تُكتب الأبجدية العربية من اليمين إلى اليسار؟", a: "نعم، تُكتب العربية وتُقرأ من اليمين إلى اليسار عكس الإنجليزية، لكنّ الأرقام تُكتب من اليسار إلى اليمين." },
  { q: "هل تتغيّر أشكال الحروف العربية؟", a: "نعم، لمعظم الحروف حتى أربعة أشكال حسب موقعها في الكلمة: منفصل، وبداية، ووسط، ونهاية. ويتعلّم الأطفال الشكل المنفصل أولاً، وهو المعروض في هذا الدليل." },
  { q: "ماذا تُسمّى الأبجدية العربية؟", a: "تُسمّى الأبجدية العربية، وكلمة «أبجد» مأخوذة من أوائل الحروف، تماماً كما جاءت كلمة alphabet من ألفا وبيتا." },
  { q: "ما الفرق بين الأبجدية العربية والإنجليزية؟", a: "العربية 28 حرفاً والإنجليزية 26، وتُكتب من اليمين إلى اليسار، وليس فيها حروف كبيرة وصغيرة، وتتّصل حروفها وتتغيّر أشكالها حسب الموقع، وفيها أصوات لا مقابل لها في الإنجليزية." },
  { q: "ما أفضل عمر لبدء تعليم الطفل الحروف العربية؟", a: "يمكن أن يبدأ التعرّض من عمر سنتين أو ثلاث عبر الأصوات والأغاني واللعب، ويتمكّن الطفل عادةً من تمييز الحروف بين 3 و6 سنوات. والأهمّ في كل عمر هو الجلسات القصيرة الممتعة المتكرّرة." },
  { q: "كم يستغرق الطفل لتعلّم الأبجدية العربية؟", a: "مع دقائق من التدريب الممتع في معظم الأيام، يميّز كثير من الأطفال الحروف الـ28 خلال أسابيع إلى أشهر قليلة، أمّا كتابتها بإتقان فتأتي بعد التمييز وتحتاج وقتاً أطول." },
];

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return generatePageMetadata(locale, "/learn/arabic-alphabet-guide", {
    // Oct 2026: "arabic letters for kids" (511 impressions), "arabic alphabet
    // for kids" (394) and "arabic alphabets for kids" (170) all sat at ~pos 7
    // with ~1% CTR. Title and H1 now carry both words and the "for kids".
    titleEn: "Arabic Alphabet for Kids: All 28 Letters with Sounds + Free PDFs",
    titleAr: "الأبجدية العربية للأطفال — الحروف الـ28 وأوراق عمل مجانية",
    descriptionEn:
      "Every Arabic letter explained for parents — how to make each sound, example words and common mistakes — plus a free tracing worksheet for every one of the 28 letters. No signup.",
    descriptionAr:
      "شرح كامل لكل حرف عربي: مخرجه وطريقة نطقه، وكلمات للأمثلة، وأشهر أخطاء الأطفال — مع لوحة حروف مجانية للطباعة وورقة تتبّع لكلّ حرف من الـ28.",
    ogType: "article",
    publishedTime: "2026-03-05",
    keywords: [
      "arabic alphabet for kids", "arabic letters for kids", "الحروف العربية للأطفال",
      "arabic letters pronunciation", "نطق الحروف العربية",
      "teach arabic alphabet", "تعليم الحروف للأطفال",
    ],
  });
}

export default async function ArabicAlphabetGuide({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  if (!isLocale(locale)) return null;
  const isAr = locale === "ar";

  return (
    <PageLayout locale={locale}>
      <ArticleMeta
        locale={locale}
        title={isAr ? "دليل الأبجدية العربية الكامل: الحروف الـ28 بالنطق والأمثلة" : "Arabic Alphabet: Complete Guide to All 28 Letters"}
        description={
          isAr
            ? "تعلم جميع الحروف العربية الـ28 مع مخرج كل حرف وكلمات للأمثلة وأخطاء الأطفال الشائعة ونصائح عملية للوالدين."
            : "Learn all 28 Arabic letters with pronunciation, English equivalents, and writing tips. A complete guide for beginners and kids."
        }
        slug="learn/arabic-alphabet-guide"
        datePublished="2026-03-05"
        dateModified="2026-06-11"
        section="Education"
        crumbs={[
          { label: locale === "ar" ? "تعلم" : "Learn", href: `/${locale}/learn` },
          { label: locale === "ar" ? "دليل الأبجدية" : "Alphabet Guide" },
        ]}
      />

      <h1 className="text-3xl font-semibold text-ink mb-2">
        {isAr ? "الحروف العربية للأطفال: دليل الأبجدية الكامل" : "The Arabic Alphabet for Kids: All 28 Letters"}
      </h1>
      <p className="text-base text-ink/75 mb-6">
        {isAr ? "تعلم جميع الحروف العربية الـ 28 مع النطق والأمثلة" : "Every Arabic letter for kids, with its sound, example words and a free printable"}
      </p>

      <ReadingAds placement="top" />

      {/* This page collected 3,298 search impressions in three months and returned
          nine clicks — people arriving from search wanted something printable and
          had to scroll past 6,000 words to find out we had it. Now they don't. */}
      <div className="mb-9 rounded-2xl border-2 border-ink bg-saffron-soft/40 p-5">
        <p className="font-display text-base font-extrabold text-ink">
          {isAr ? "تريد نسخة للطباعة؟" : "Want this on paper?"}
        </p>
        <p className="mt-1 text-sm leading-relaxed text-ink/75">
          {isAr
            ? "لوحة الحروف الـ28 في صفحة واحدة للتعليق على الجدار، وورقة تتبّع كاملة لكلّ حرف. ملفات PDF مجانية بلا تسجيل."
            : "All 28 letters on one sheet to pin on the wall, and a full tracing page for every letter. Free PDFs, no signup."}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href={`/${locale}/printables/arabic-alphabet-chart`} className="btn-chunky text-sm">
            {isAr ? "لوحة الحروف (صفحة)" : "Alphabet chart (1 page)"}
          </Link>
          <Link href={`/${locale}/printables/arabic-alphabet-tracing`} className="btn-chunky btn-chunky-ghost text-sm">
            {isAr ? "أوراق التتبّع (28 صفحة)" : "Tracing sheets (28 pages)"}
          </Link>
          <Link href={`/${locale}/printables#letters`} className="btn-chunky btn-chunky-ghost text-sm">
            {isAr ? "حرف واحد في كل مرّة" : "One letter at a time"}
          </Link>
        </div>
      </div>

      <div className="mb-10 overflow-hidden rounded-3xl border-[2.5px] border-ink bg-card shadow-[4px_4px_0_0_var(--ink)]">
        <Image
          src="/images/learn/learn_alphabet_guide.webp"
          alt={isAr ? "دليل الأبجدية العربية" : "Arabic alphabet guide"}
          width={1200}
          height={630}
          priority
          className="w-full object-cover"
        />
      </div>

      <div className="text-base leading-relaxed text-ink/80 mb-8 space-y-3">
        <p>
          {isAr
            ? "الأبجدية العربية هي واحدة من أكثر أنظمة الكتابة استخداماً في العالم. تتكون من 28 حرفاً تُكتب من اليمين إلى اليسار. على عكس الأبجدية اللاتينية، تتغير أشكال الحروف العربية حسب موقعها في الكلمة — بداية أو وسط أو نهاية."
            : "The Arabic alphabet is one of the most widely used writing systems in the world. It consists of 28 letters written from right to left. Unlike the Latin alphabet, Arabic letter shapes change depending on their position in a word — beginning, middle, or end."}
        </p>
        <p>
          {isAr
            ? "في هذا الدليل، سنستعرض كل حرف بشكله المنفصل — وهو الشكل الأساسي الذي يتعلمه الأطفال أولاً. هذا هو نفس الشكل الذي يعرضه تطبيق عرب فنجرز عندما يضغط طفلك على المفاتيح."
            : "In this guide, we'll cover each letter in its isolated form — the basic shape that children learn first. This is the same form that ArabFingers displays when your child presses keys."}
        </p>
        <p>
          {isAr
            ? "وأفضل طريقة للاستفادة من هذا الدليل أن تبدأ مع طفلك بالاستماع: اضغطا على كل حرف في الشبكة التفاعلية أدناه لتسمعا نطقه الحقيقي بصوت واضح. ثم انتقلا إلى شرح الحرف المفصّل، حيث تجد مخرجه وطريقة نطقه، وكلمات للأمثلة، وأشهر خطأ يقع فيه الأطفال، ونصيحة عملية لك. وأخيراً ثبّتا ما تعلّمتماه باللعب في تطبيق عرب فنجرز أو بأوراق العمل القابلة للطباعة."
            : "The best way to use this guide is to learn each letter in three steps. First, listen: tap any letter in the interactive grid below to hear its real, clearly-spoken sound. Next, read that letter's deep dive — how the sound is made, example words, the single most common mistake children make, and one practical parent tip. Finally, lock it in through play in the ArabFingers game or with the free printable worksheets. Listen, read, then practice."}
        </p>
      </div>

      <InteractiveAlphabet locale={locale} />

      <div className="rounded-xl border border-accent/20 bg-accent/5 p-4 mb-10 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink/70">
          {isAr
            ? "تريد التدرّب بعيداً عن الشاشة؟ اطبع أوراق عمل الحروف العربية مجاناً."
            : "Want to practice off-screen? Print free Arabic letter worksheets."}
        </p>
        <Link
          href={`/${locale}/printables`}
          className="shrink-0 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-slate-950 hover:scale-105 transition"
        >
          {isAr ? "📄 أوراق العمل" : "📄 Printable Worksheets"}
        </Link>
      </div>

      <h2 className="text-2xl font-semibold text-ink mb-4">
        {isAr ? "كل حرف بالتفصيل" : "Every Letter in Detail"}
      </h2>
      <div className="space-y-6 mb-10">
        {letterGuide.map((l, i) => (
          <article key={l.ar} id={`letter-${l.enName.toLowerCase()}`} className="rounded-2xl border border-ink/10 bg-white/5 p-5 grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-5">
            <div className="mx-auto w-44 sm:w-full">
              <LetterCard entry={l} index={i} locale={locale} />
            </div>
            <div className="min-w-0 space-y-3">
              <h3 className="text-lg font-bold text-ink">
                {isAr ? `حرف ال${l.arName}` : `${l.enName} (${l.arName})`}{" "}
                <span className="text-sm font-normal text-ink/75">
                  {isAr
                    ? l.difficulty === "easy" ? "— سهل النطق" : l.difficulty === "medium" ? "— متوسط" : "— يحتاج تدريباً"
                    : l.difficulty === "easy" ? "— easy" : l.difficulty === "medium" ? "— medium" : "— challenging"}
                </span>
              </h3>
              <p className="text-sm leading-relaxed text-ink/80">
                <strong className="text-teal-800">{isAr ? "كيف ننطقه: " : "How to say it: "}</strong>
                {isAr ? l.soundHowToAr : l.soundHowToEn}
              </p>
              <p className="text-sm leading-relaxed text-ink/80">
                <strong className="text-teal-800">{isAr ? "ميّزه عن أشباهه: " : "Compared to English: "}</strong>
                {isAr ? l.comparisonAr : l.comparisonEn}
              </p>
              <div className="flex flex-wrap gap-2">
                {l.examples.map((ex) => (
                  <span key={ex.word} className="rounded-xl border border-ink/10 bg-white/5 px-3 py-1.5 text-sm text-ink/85">
                    {ex.emoji} <span style={{ fontFamily: "var(--font-noto-naskh), serif" }}>{ex.word}</span>{" "}
                    <span className="text-ink/75">{isAr ? `— ${ex.meaningAr}` : `(${ex.translit} — ${ex.meaningEn})`}</span>
                  </span>
                ))}
              </div>
              <p className="text-sm leading-relaxed text-ink/80">
                <strong className="text-rose-800">{isAr ? "الخطأ الشائع: " : "Common mistake: "}</strong>
                {isAr ? l.mistakeAr : l.mistakeEn}
              </p>
              <p className="text-sm leading-relaxed text-ink/80">
                <strong className="text-emerald-800">{isAr ? "نصيحة للوالدين: " : "Parent tip: "}</strong>
                {isAr ? l.parentTipAr : l.parentTipEn}
              </p>
              {/* Every letter section can satisfy "arabic letter X worksheet"
                  intent on its own — that long tail is what this guide's 3.4K
                  monthly impressions never converted into clicks. */}
              <Link
                href={`/${locale}/printables/letters/${l.enName.toLowerCase()}`}
                className="inline-flex min-h-11 items-center text-sm font-bold text-teal-800 underline underline-offset-4"
              >
                {isAr
                  ? `ورقة تتبّع حرف ال${l.arName} + النطق ←`
                  : `Get the ${l.enName} (${l.ar}) tracing worksheet →`}
              </Link>
            </div>
          </article>
        ))}
      </div>

      <div className="text-center py-6">
        <Link
          href={`/${locale}/play`}
          className="btn-chunky inline-flex items-center gap-2 px-6 py-3 text-base transition hover:scale-105"
        >
          🚀 {isAr ? "تدرب على الحروف في عرب فنجرز" : "Practice Letters in ArabFingers"}
        </Link>
      </div>

      <section className="mt-6 border-t border-ink/10 pt-6">
        <h2 className="text-lg font-semibold text-ink mb-3">
          {isAr ? "أدلة ذات صلة" : "Related guides"}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { href: "/learn/arabic-letter-forms", en: "How Arabic letters change shape", ar: "كيف تتغير أشكال الحروف" },
            { href: "/learn/first-arabic-words", en: "First Arabic words for kids", ar: "أول كلمات عربية للأطفال" },
            { href: "/learn/arabic-colors", en: "Colors in Arabic for kids", ar: "الألوان بالعربية للأطفال" },
            { href: "/learn/arabic-numbers", en: "Arabic numbers (1–10)", ar: "الأرقام العربية (1–10)" },
            { href: "/learn/arabic-vs-english", en: "Arabic vs English alphabet", ar: "الأبجدية العربية مقابل الإنجليزية" },
            { href: "/learn/teaching-arabic-to-kids", en: "Teaching Arabic to kids", ar: "تعليم العربية للأطفال" },
          ].map((r) => (
            <Link key={r.href} href={`/${locale}${r.href}`} className="rounded-xl border border-ink/10 bg-white/5 p-3 text-sm text-ink/75 hover:bg-white/10 hover:text-teal-800 transition">
              {isAr ? r.ar : r.en} →
            </Link>
          ))}
        </div>
      </section>

      <FaqSection
        locale={locale}
        title={isAr ? "أسئلة شائعة عن الأبجدية العربية" : "Frequently Asked Questions About the Arabic Alphabet"}
        items={isAr ? alphabetFaqAr : alphabetFaqEn}
      />
      <RelatedArticles locale={locale} articles={getRelatedArticles(locale, "arabic-alphabet-guide")} />

      <HowToSchema locale={locale} />
    </PageLayout>
  );
}

function HowToSchema({ locale }: { locale: string }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name:
      locale === "ar"
        ? "كيف تعلّم طفلك الأبجدية العربية"
        : "How to teach your child the Arabic alphabet",
    description:
      locale === "ar"
        ? "خطوات بسيطة لتعليم الأطفال الحروف العربية الـ 28 من خلال اللعب والتكرار."
        : "Simple steps to teach children the 28 Arabic letters through play and repetition.",
    inLanguage: locale === "ar" ? "ar" : "en",
    step: [
      {
        "@type": "HowToStep",
        name: locale === "ar" ? "ابدأ بالاستماع" : "Start with listening",
        text:
          locale === "ar"
            ? "اضغط على كل حرف في الشبكة التفاعلية لسماع نطقه بالعربية والإنجليزية."
            : "Tap each letter in the interactive grid to hear its Arabic and English pronunciation.",
      },
      {
        "@type": "HowToStep",
        name: locale === "ar" ? "اربط الشكل بالصوت" : "Connect shape to sound",
        text:
          locale === "ar"
            ? "اعرض شكل الحرف المنفصل وكرّر اسمه حتى يربط الطفل بين الشكل والصوت."
            : "Show the isolated letter shape and repeat its name so the child links shape to sound.",
      },
      {
        "@type": "HowToStep",
        name: locale === "ar" ? "تدرّب باللعب" : "Practice through play",
        text:
          locale === "ar"
            ? "استخدم لعبة عرب فنجرز وأوراق العمل القابلة للطباعة للتكرار الممتع بدون ضغط."
            : "Use the Arab Fingers letter game and printable worksheets for fun, pressure-free repetition.",
      },
    ],
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
