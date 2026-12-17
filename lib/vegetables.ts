// lib/vegetables.ts
//
// «تعرّف على الخضار»: vegetables that introduce themselves, one tabbed book
// each (design: docs/superpowers/specs/2026-12-17-vegetables-book-design.md).
//
// Data only, no imports: scripts/story-media.mjs reads it under Node too.
// Writing rules are those of lib/stories.ts (full tashkeel, repeated sentence
// patterns, one breath per sentence). Health lines say no more than the
// evidence does.

export type VegetablePage = {
  /** Fully vocalised. A line break separates the recipe's dish name and steps. */
  ar: string;
  translit: string;
  en: string;
};

export type Vegetable = {
  slug: string;
  /** Same name as on /learn/arabic-fruits-vegetables. */
  nameAr: string;
  nameEn: string;
  translit: string;
  /** Regional names, shown on a tag on the first page and never spoken. */
  also: string[];
  /** One page per VEGETABLE_TABS entry, in that order. */
  pages: VegetablePage[];
};

export const VEGETABLE_TABS = [
  { en: "Hello", ar: "مرحبا" },
  { en: "I grow", ar: "أين أنمو" },
  { en: "Inside me", ar: "في داخلي" },
  { en: "I help", ar: "كيف أساعدك" },
  { en: "My taste", ar: "طعمي" },
  { en: "Let's cook", ar: "هيّا نطبخ" },
];

export const vegetables: Vegetable[] = [
  {
    slug: "carrot",
    nameAr: "جَزَر",
    nameEn: "Carrot",
    translit: "jazar",
    also: [],
    pages: [
      {
        ar: "مَرْحَبًا! أَنَا الْجَزَرُ. لَوْنِي بُرْتُقَالِيٌّ، وَشَعْرِي أَخْضَرُ.",
        translit: "marHaban! ana-l-jazar. lawnii burtuqaaliyy, wa-shaʿrii akhDar.",
        en: "Hello! I'm the carrot. I am orange, and my hair is green.",
      },
      {
        ar: "أَنْمُو تَحْتَ التُّرَابِ. أَنَا جِذْرٌ، وَأَوْرَاقِي فَوْقِي فِي الشَّمْسِ.",
        translit: "anmuu taHta-t-turaab. ana jidhr, wa-awraaqii fawqii fi-sh-shams.",
        en: "I grow under the soil. I am a root, and my leaves are above me in the sun.",
      },
      {
        ar: "اُنْظُرْ! فِي دَاخِلِي دَائِرَةٌ صَغِيرَةٌ وَسَطَ دَائِرَةٍ كَبِيرَةٍ.",
        translit: "unZur! fii daakhilii daa'ira Saghiira wasaTa daa'ira kabiira.",
        en: "Look! Inside me there is a small circle in the middle of a big circle.",
      },
      {
        ar: "أُسَاعِدُ عَيْنَيْكَ. جِسْمُكَ يَصْنَعُ مِنِّي فِيتَامِينَ أَلِفْ.",
        translit: "usaaʿidu ʿaynayk. jismuka yaSnaʿu minnii fiitaamiin alif.",
        en: "I help your eyes. Your body makes vitamin A from me.",
      },
      {
        ar: "طَعْمِي حُلْوٌ. قَرْمِشْنِي بِأَسْنَانِكَ!",
        translit: "Taʿmii Hulw. qarmishnii bi-asnaanik!",
        en: "I taste sweet. Crunch me with your teeth!",
      },
      {
        ar: "سَلَطَةُ الْجَزَرِ بِالْبُرْتُقَالِ.\nاِغْسِلِ الْجَزَرَ.\nاُبْشُرْهُ مَعَ مَامَا أَوْ بَابَا.\nأَضِفْ عَصِيرَ الْبُرْتُقَالِ، ثُمَّ ذُقْ!",
        translit: "salaTatu-l-jazari bi-l-burtuqaal.\nighsili-l-jazar.\nubshurhu maʿa maamaa aw baabaa.\naDif ʿaSiira-l-burtuqaal, thumma dhuq!",
        en: "Carrot salad with orange.\nWash the carrots.\nGrate them with mama or baba.\nAdd orange juice, then taste!",
      },
    ],
  },
];

/** The name with its article and without vowel marks, for titles and labels. */
export const vegetableTitleAr = (v: Vegetable) => `ال${v.nameAr.replace(/[\u064B-\u0652\u0670]/g, "")}`;
