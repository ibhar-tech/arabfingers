import { arabicPages, worksheetSets } from "@/lib/worksheets";
import { stories } from "@/lib/stories";
import { spotArt, storyCover } from "@/lib/cardArt";
import { vegetables } from "@/lib/vegetables";

export type ActivityKind = "worksheets" | "games" | "stories" | "science";
export type LearningActivity = {
  href: string;
  kind: ActivityKind;
  title: string;
  description: string;
  searchText: string;
  ages: [number, number];
  detail: string;
  image: string;
};

function ageRange(label: string): [number, number] {
  const ages = label.match(/\d+/g)?.map(Number);
  return ages?.length === 2 ? [ages[0], ages[1]] : [3, 8];
}

export function getActivityCatalog(locale: string): LearningActivity[] {
  const ar = locale === "ar";
  const worksheets: LearningActivity[] = worksheetSets.map((pack) => ({
    href: `/printables/${pack.id}`, kind: "worksheets",
    title: ar ? pack.titleAr : pack.titleEn,
    description: ar ? pack.descAr : pack.descEn,
    searchText: `${pack.titleAr} ${pack.titleEn} ${pack.descAr} ${pack.descEn}`,
    ages: ageRange(pack.ageEn),
    detail: `${ar ? arabicPages(pack.pages) : `${pack.pages} ${pack.pages === 1 ? "page" : "pages"}`} · PDF`,
    image: `/printables/previews/${pack.id}.png`,
  }));
  const storyActivities: LearningActivity[] = stories.map((story) => ({
    href: `/stories/${story.slug}`, kind: "stories",
    title: ar ? story.titleAr : story.titleEn,
    description: ar ? story.introAr : story.introEn,
    searchText: `${story.titleAr} ${story.titleEn} ${story.introAr} ${story.introEn}`,
    ages: ageRange(story.agesEn), detail: ar ? story.minutesAr : story.minutesEn,
    image: storyCover(story.slug),
  }));
  const vegetableBooks: LearningActivity = {
    href: "/vegetables", kind: "stories",
    title: ar ? "تعرّف على الخضار" : "Meet our vegetable friends",
    description: ar ? "خضار مرسومة تعرّف بنفسها بالعربية: أين تنمو، وما طعمها، وماذا نطبخ بها." : "Painted vegetables introduce themselves in Arabic: where they grow, how they taste and what to cook.",
    searchText: vegetables.map((v) => `${v.nameEn} ${v.nameAr.replace(/[\u064B-\u0652\u0670]/g, "")} ${v.also.join(" ")}`).join(" ") + " vegetables vegetable خضار خضروات",
    ages: [3, 7], detail: ar ? `${vegetables.length} كتب` : `${vegetables.length} books`,
    image: spotArt("/vegetables"),
  };
  const interactives = [
    { href: "/games/count", kind: "games", en: "Count & discover", ar: "عُدّ واكتشف", descEn: "Count the fruit and match Arabic numerals from 1 to 10.", descAr: "عُدّ الفاكهة واختر الرقم المناسب من 1 إلى 10.", ages: [3, 6] },
    { href: "/games/dots", kind: "games", en: "How many dots?", ar: "كم نقطة؟", descEn: "Read the dots and tap the right letter among look-alikes.", descAr: "اقرأ النقاط وانقر الحرف الصحيح بين الحروف المتشابهة.", ages: [4, 7] },
    { href: "/games/memory", kind: "games", en: "Memory match", ar: "لعبة الذاكرة", descEn: "Pair each letter with a picture word that starts with it.", descAr: "طابق كلّ حرف مع كلمة مصوّرة تبدأ به.", ages: [3, 7] },
    { href: "/games/trace", kind: "games", en: "Trace the letters", ar: "تتبّع الحروف", descEn: "Follow each Arabic letter with a finger or a pencil on screen.", descAr: "اتبع شكل كل حرف عربي بإصبعك أو بالقلم على الشاشة.", ages: [4, 7] },
    { href: "/games/tap", kind: "games", en: "Listen & find", ar: "استمع وابحث", descEn: "Listen to a letter, then find its matching shape.", descAr: "استمع إلى الحرف، ثم ابحث عن شكله الصحيح.", ages: [3, 7] },
    { href: "/coloring", kind: "games", en: "Little color studio", ar: "مرسم الألوان الصغير", descEn: "Make the alphabet your own with colors and stickers.", descAr: "لوّن الحروف وزيّنها بالملصقات على ذوقك.", ages: [3, 7] },
    { href: "/play", kind: "games", en: "Letter playground", ar: "ملعب الحروف", descEn: "Tap a letter and hear its name. Explore at your own pace.", descAr: "المس الحرف واسمع اسمه. اكتشف الحروف على مهلك.", ages: [3, 6] },
    { href: "/learn/solar-system", kind: "science", en: "A trip through space", ar: "رحلة في الفضاء", descEn: "Explore the planets in an interactive solar system.", descAr: "اكتشف الكواكب في مجموعة شمسية تفاعلية.", ages: [4, 8] },
    { href: "/learn/water-cycle", kind: "science", en: "Where does rain come from?", ar: "من أين يأتي المطر؟", descEn: "Follow water from the sea to the clouds and back.", descAr: "اتبع رحلة الماء من البحر إلى السحب ثم عودته.", ages: [4, 8] },
    { href: "/learn/states-of-matter", kind: "science", en: "Ice, water & steam", ar: "ثلج وماء وبخار", descEn: "Discover solids, liquids and gases with a hands-on simulation.", descAr: "اكتشف حالات المادة الصلبة والسائلة والغازية بمحاكاة تفاعلية.", ages: [5, 8] },
    { href: "/learn/gravity", kind: "science", en: "Let's explore gravity", ar: "لنكتشف الجاذبية", descEn: "Experiment with falling objects and find out what pulls them down.", descAr: "جرّب إسقاط الأشياء واكتشف ما يجذبها إلى الأرض.", ages: [5, 8] },
  ] as const;
  const games: LearningActivity[] = interactives.map((activity) => ({
    href: activity.href, kind: activity.kind, title: ar ? activity.ar : activity.en,
    description: ar ? activity.descAr : activity.descEn,
    searchText: `${activity.en} ${activity.ar} ${activity.descEn} ${activity.descAr}`,
    ages: [...activity.ages], image: spotArt(activity.href),
    detail: ar ? "نشاط تفاعلي" : "Interactive activity",
  }));
  return [worksheets[0], games[0], vegetableBooks, storyActivities[0], worksheets[2], games[1], games[5],
    ...worksheets.slice(1, 2), ...worksheets.slice(3), ...games.slice(2, 5), ...games.slice(6), ...storyActivities.slice(1)];
}
