import Link from "next/link";
import { CardArt } from "@/components/CardArt";
import { spotArt } from "@/lib/cardArt";
import { vegetables } from "@/lib/vegetables";

/** The way into «تعرّف على الخضار» from the stories, the food words and the food colouring pack. */
export function VegetableBooksLink({ locale }: { locale: string }) {
  const isAr = locale === "ar";
  return (
    <aside className="my-8">
      <Link href={`/${locale}/vegetables`} className="card-stock taped flex flex-col gap-5 p-5 sm:flex-row sm:items-center">
        <CardArt src={spotArt("/vegetables")} className="sm:w-64 sm:shrink-0" />
        <span className="min-w-0">
          <strong className="block font-display text-xl font-extrabold text-ink">{isAr ? "تعرّف على الخضار" : "Meet our vegetable friends"}</strong>
          <span className="mt-2 block text-sm leading-relaxed text-ink/75">
            {isAr
              ? `${vegetables.length} كتب مصوّرة ومسموعة: كلّ واحد من الخضار يخبرك أين ينمو، وماذا في داخله، وما طعمه، وماذا نطبخ به.`
              : `${vegetables.length} picture books that speak Arabic. Each vegetable tells you where it grows, what is inside it, how it tastes and what to cook with it.`}
          </span>
        </span>
      </Link>
    </aside>
  );
}
