import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PageLayout } from "@/components/PageLayout";
import { ReadingAds } from "@/components/ReadingAds";
import { StoryBook } from "@/components/storybook/StoryBook";
import { isLocale, locales } from "@/lib/locales";
import { generatePageMetadata } from "@/lib/seo";
import { storyImage } from "@/lib/storyMedia";
import { VEGETABLE_TABS, vegetableTitleAr, vegetables } from "@/lib/vegetables";

/* One vegetable's tabbed book, with its full text below in plain HTML. */

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) => vegetables.map((v) => ({ locale, slug: v.slug })));
}

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const v = vegetables.find((x) => x.slug === slug);
  if (!v) return {};
  const ar = vegetableTitleAr(v);
  return generatePageMetadata(locale, `/vegetables/${slug}`, {
    titleEn: `${v.nameEn} in Arabic: a Picture Book for Kids with Audio`,
    titleAr: `${ar} للأطفال: كتاب مصوّر ومسموع`,
    descriptionEn: `${v.nameEn} in Arabic is ${v.nameAr} (${v.translit}). Hear it say where it grows, what is inside, how it helps and how it tastes, then cook a simple dish together.`,
    descriptionAr: `كتاب مصوّر ومسموع عن ${ar}: مكان النموّ، وما في الداخل، والفائدة، والطعم، ووصفة سهلة نحضّرها معاً. نصّ مشكول مع الترجمة الإنجليزية.`,
    ogType: "article",
  });
}

export default async function VegetablePage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  if (!isLocale(locale)) return null;
  const at = vegetables.findIndex((x) => x.slug === slug);
  if (at < 0) notFound();

  const v = vegetables[at];
  const others = vegetables.filter((x) => x !== v);
  const following = vegetables[(at + 1) % vegetables.length];
  const isAr = locale === "ar";
  const tt = (en: string, ar: string) => (isAr ? ar : en);
  const name = tt(v.nameEn, vegetableTitleAr(v));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: tt(`${v.nameEn} in Arabic`, vegetableTitleAr(v)),
    alternateName: v.nameAr,
    url: `https://www.arabfingers.site/${locale}/vegetables/${v.slug}`,
    inLanguage: ["ar", "en"],
    isAccessibleForFree: true,
    learningResourceType: "Picture book",
    typicalAgeRange: "3-7",
    author: { "@type": "Organization", name: "IBHAR TECH LEARNING" },
  };

  return (
    <PageLayout locale={locale} topAd={false}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs locale={locale} crumbs={[{ label: tt("Vegetable friends", "تعرّف على الخضار"), href: `/${locale}/vegetables` }, { label: name }]} />

      <header className="mt-4 max-w-3xl">
        <h1 className="font-display text-3xl font-extrabold leading-tight text-ink">{tt(`${v.nameEn} in Arabic`, `تعرّف على ${vegetableTitleAr(v)}`)}</h1>
        <p className="mt-1 text-xl text-teal-800">
          <span lang="ar" dir="rtl" className="font-arabic-display">{v.nameAr}</span> · <span lang="ar-Latn" dir="ltr" className="italic">{v.translit}</span>
          {isAr && <> · <span lang="en" dir="ltr">{v.nameEn}</span></>}
        </p>
      </header>

      <ReadingAds placement="top" />
      <div className="mt-8">
        <StoryBook
          // A new book starts closed at its first page.
          key={v.slug}
          set="vegetables"
          slug={v.slug}
          locale={locale}
          scenes={v.pages}
          titleAr={vegetableTitleAr(v)}
          titleEn={v.nameEn}
          tabs={VEGETABLE_TABS.map((x) => x[locale])}
          character={name}
          tag={v.also.length ? tt(`Also called ${v.also.join(" or ")}`, `من أسمائي أيضاً: ${v.also.join("، ")}`) : undefined}
          next={others.length ? { href: `/${locale}/vegetables/${following.slug}`, label: tt(`Next friend: ${following.nameEn}`, `الصديق التالي: ${vegetableTitleAr(following)}`) } : undefined}
        />
      </div>

      <section className="mx-auto mt-12 max-w-3xl">
        <h2 className="font-display text-xl font-extrabold text-ink">{tt("Read the whole book", "اقرأ الكتاب كاملاً")}</h2>
        <a href={`/vegetables/${v.slug}.pdf`} download className="btn-chunky mt-4 inline-flex text-sm">
          ⬇ {tt("Print the book: free PDF", "اطبع الكتاب: ملف PDF مجاني")}
        </a>
        <ol className="mt-5 space-y-5">
          {v.pages.map((p, i) => (
            <li key={i} className="card-stock p-5 sm:p-6">
              <h3 className="font-display text-sm font-extrabold text-teal-800">{VEGETABLE_TABS[i][locale]}</h3>
              <p className="mt-2 whitespace-pre-line font-arabic-display text-2xl leading-relaxed text-ink sm:text-3xl" lang="ar" dir="rtl">{p.ar}</p>
              <p className="mt-2 whitespace-pre-line text-sm italic text-ink/70" lang="ar-Latn" dir="ltr">{p.translit}</p>
              <p className="mt-1 whitespace-pre-line text-base text-ink/75" lang="en" dir="ltr">{p.en}</p>
            </li>
          ))}
        </ol>

        <aside className="mt-8 rounded-2xl border-2 border-ink/15 bg-saffron-soft/40 p-5 text-sm leading-relaxed text-ink/80">
          <strong className="text-ink">{tt("For parents: ", "للأهل: ")}</strong>
          {tt(
            "A grown-up does the cutting, grating and heating. For the youngest, grate raw carrot, cut cucumber and pepper into narrow sticks, quarter cherry tomatoes and squash peas. Check for allergies, such as sesame in tahini and zaatar, egg, milk in yoghurt and wheat in bread.",
            "القطع والبشر والطبخ على الكبار. للصغار جداً: ابشروا الجزر النيء، وقطّعوا الخيار والفلفل أصابع رفيعة، وقطّعوا الطماطم الكرزية أرباعاً، واهرسوا البازلاء. وانتبهوا للحساسية، كالسمسم في الطحينة والزعتر، والبيض، والحليب في الزبادي، والقمح في الخبز.",
          )}
        </aside>
      </section>

      <section className="mx-auto mt-12 max-w-3xl">
        {others.length > 0 && (
          <>
            <h2 className="font-display text-xl font-extrabold text-ink">{tt("More vegetable friends", "أصدقاء آخرون")}</h2>
            <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link href={`/${locale}/vegetables/${o.slug}`} className="card-stock flex h-full flex-col items-center p-3 text-center">
                    <Image src={storyImage(o.slug, 0, "vegetables")} alt="" width={675} height={900} unoptimized className="h-28 w-full object-contain" />
                    <span className="mt-2 font-arabic-display text-xl font-bold text-ink" lang="ar" dir="rtl">{o.nameAr}</span>
                    <span className="text-xs font-bold text-teal-800" lang="en" dir="ltr">{o.nameEn}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="mt-3 flex flex-wrap gap-x-5 text-sm font-bold *:inline-flex *:min-h-11 *:items-center">
          <Link href={`/${locale}/vegetables`} className="text-teal-800 underline underline-offset-4">{tt("All vegetable friends", "كل الأصدقاء")}</Link>
          <Link href={`/${locale}/learn/arabic-fruits-vegetables`} className="text-teal-800 underline underline-offset-4">{tt("Fruit and vegetable names in Arabic", "أسماء الفواكه والخضروات")}</Link>
          <Link href={`/${locale}/printables/arabic-fruits-vegetables-coloring`} className="text-teal-800 underline underline-offset-4">{tt("Fruit and vegetable colouring book", "كتاب تلوين الفواكه والخضروات")}</Link>
        </div>
      </section>
    </PageLayout>
  );
}
