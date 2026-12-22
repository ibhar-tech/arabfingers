import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PageLayout } from "@/components/PageLayout";
import { ReadingAds } from "@/components/ReadingAds";
import { isLocale, locales } from "@/lib/locales";
import { generatePageMetadata } from "@/lib/seo";
import { storyImage } from "@/lib/storyMedia";
import { VEGETABLE_TABS, vegetableTitleAr, vegetables } from "@/lib/vegetables";

/* The cover of «تعرّف على الخضار»: pick a vegetable, open its book. */

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return generatePageMetadata(locale, "/vegetables", {
    titleEn: "Arabic Vegetable Picture Books for Kids, Read Aloud",
    titleAr: "تعرّف على الخضار: كتب مصوّرة ومسموعة للأطفال",
    descriptionEn: "Painted vegetables introduce themselves in spoken Arabic: where they grow, what is inside, how they taste and a dish to make together. With English and pronunciation.",
    descriptionAr: "خضار مرسومة تعرّف بنفسها بصوت عربي واضح: أين تنمو، وماذا في داخلها، وما طعمها، وطبق نحضّره معاً. نصّ مشكول مع الترجمة الإنجليزية.",
  });
}

export default async function VegetablesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  if (!isLocale(locale)) return null;
  const isAr = locale === "ar";
  const tt = (en: string, ar: string) => (isAr ? ar : en);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: tt("Vegetable Friends: Arabic picture books", "تعرّف على الخضار"),
    url: `https://www.arabfingers.site/${locale}/vegetables`,
    inLanguage: locale,
    hasPart: vegetables.map((v) => ({
      "@type": "LearningResource",
      name: tt(`${v.nameEn} in Arabic`, vegetableTitleAr(v)),
      url: `https://www.arabfingers.site/${locale}/vegetables/${v.slug}`,
    })),
  };

  return (
    <PageLayout locale={locale}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs locale={locale} crumbs={[{ label: tt("Vegetable friends", "تعرّف على الخضار") }]} />

      <section className="mt-4 max-w-3xl">
        <h1 className="font-display text-3xl font-extrabold leading-tight text-ink">{tt("Vegetable Friends, in Arabic", "تعرّف على الخضار")}</h1>
        <p className="mt-3 text-base leading-relaxed text-ink/75">
          {tt(
            "Pick a friend and open its book. Each one says hello in Arabic, then tells you where it grows, what is inside it, how it helps you and how it tastes. The last page is a dish to make together.",
            "اختر صديقاً وافتح كتابه. سيسلّم عليك، ثم يخبرك أين ينمو، وماذا في داخله، وكيف يساعدك، وما طعمه. وفي الصفحة الأخيرة طبق تحضّرانه معاً.",
          )}
        </p>
      </section>

      <ReadingAds placement="top" />

      <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
        {vegetables.map((v) => (
          <li key={v.slug}>
            <Link href={`/${locale}/vegetables/${v.slug}`} className="card-stock taped flex h-full flex-col items-center p-4 text-center transition">
              <Image src={storyImage(v.slug, 0, "vegetables")} alt="" width={675} height={900} unoptimized className="h-44 w-full object-contain sm:h-52" />
              <h2 className="mt-3 font-arabic-display text-3xl font-bold leading-snug text-ink" lang="ar" dir="rtl">{v.nameAr}</h2>
              <p className="text-sm font-bold text-teal-800" lang="en" dir="ltr">
                {v.nameEn} <span className="font-normal italic text-ink/70" lang="ar-Latn">{v.translit}</span>
              </p>
            </Link>
          </li>
        ))}
      </ul>

      <section className="mx-auto mt-12 max-w-3xl">
        <h2 className="font-display text-xl font-extrabold text-ink">{tt("How to use the books", "كيف نقرأ الكتب معاً")}</h2>
        <p className="mt-4 text-base leading-relaxed text-ink/75">
          {tt(
            `Each book has ${VEGETABLE_TABS.length} short pages with tabs on the edge. Press Listen, then say the sentence together. The voice speaks Arabic first; parents can switch it to English. Meet a vegetable here, then look for it in the kitchen.`,
            `في كل كتاب ${VEGETABLE_TABS.length} صفحات قصيرة لها ألسنة ملوّنة على الحافة. اضغطوا «استمع» ثم قولوا الجملة معاً. الصوت بالعربية أولاً، ويمكن تحويله إلى الإنجليزية. تعرّفوا على الخضار هنا، ثم ابحثوا عنها في المطبخ.`,
          )}
        </p>
        <div className="mt-3 flex flex-wrap gap-x-5 text-sm font-bold *:inline-flex *:min-h-11 *:items-center">
          <Link href={`/${locale}/learn/arabic-fruits-vegetables`} className="text-teal-800 underline underline-offset-4">{tt("Fruit and vegetable names in Arabic", "أسماء الفواكه والخضروات")}</Link>
          <Link href={`/${locale}/printables/arabic-fruits-vegetables-coloring`} className="text-teal-800 underline underline-offset-4">{tt("Fruit and vegetable colouring book", "كتاب تلوين الفواكه والخضروات")}</Link>
        </div>
      </section>
    </PageLayout>
  );
}
