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
  {
    slug: "tomato",
    nameAr: "طَمَاطِم",
    nameEn: "Tomato",
    translit: "TamaaTim",
    also: ["بندورة", "قوطة"],
    pages: [
      {
        ar: "مَرْحَبًا! أَنَا الطَّمَاطِمُ. لَوْنِي أَحْمَرُ، وَخَدِّي نَاعِمٌ.",
        translit: "marHaban! ana-T-TamaaTim. lawnii aHmar, wa-khaddii naaʿim.",
        en: "Hello! I'm the tomato. I am red, and my cheek is smooth.",
      },
      {
        ar: "أَنْمُو عَلَى نَبْتَةٍ طَوِيلَةٍ. أَكُونُ خَضْرَاءَ، ثُمَّ أَصِيرُ حَمْرَاءَ.",
        translit: "anmuu ʿalaa nabta Tawiila. akuunu khaDraa', thumma aSiiru Hamraa'.",
        en: "I grow on a tall plant. First I am green, then I turn red.",
      },
      {
        ar: "اُنْظُرْ! فِي دَاخِلِي عَصِيرٌ وَبُذُورٌ صَغِيرَةٌ كَثِيرَةٌ.",
        translit: "unZur! fii daakhilii ʿaSiir wa-budhuur Saghiira kathiira.",
        en: "Look! Inside me there is juice and many tiny seeds.",
      },
      {
        ar: "أُسَاعِدُ جِلْدَكَ. فِيَّ فِيتَامِينُ سِي، لِيَبْقَى جِلْدُكَ قَوِيًّا.",
        translit: "usaaʿidu jildak. fiyya fiitaamiin sii, li-yabqaa jilduka qawiyyan.",
        en: "I help your skin. I have vitamin C, to keep your skin strong.",
      },
      {
        ar: "طَعْمِي حُلْوٌ وَحَامِضٌ قَلِيلًا. عَصِيرِي يَسِيلُ عَلَى ذَقَنِكَ!",
        translit: "Taʿmii Hulw wa-HaamiD qaliilan. ʿaSiirii yasiilu ʿalaa dhaqanik!",
        en: "I taste sweet and a little sour. My juice runs down your chin!",
      },
      {
        ar: "شَكْشُوكَةُ الطَّمَاطِمِ.\nاِغْسِلِ الطَّمَاطِمَ.\nاُطْبُخْهَا بِالْبَيْضِ مَعَ مَامَا أَوْ بَابَا.\nغَمِّسِ الْخُبْزَ، ثُمَّ ذُقْ!",
        translit: "shakshuukatu-T-TamaaTim.\nighsili-T-TamaaTim.\nuTbukhhaa bi-l-bayDi maʿa maamaa aw baabaa.\nghammisi-l-khubz, thumma dhuq!",
        en: "Tomato shakshuka.\nWash the tomatoes.\nCook them with eggs, with mama or baba.\nDip your bread, then taste!",
      },
    ],
  },
  {
    slug: "cucumber",
    nameAr: "خِيَار",
    nameEn: "Cucumber",
    translit: "khiyaar",
    also: [],
    pages: [
      {
        ar: "مَرْحَبًا! أَنَا الْخِيَارُ. لَوْنِي أَخْضَرُ، وَجِسْمِي طَوِيلٌ.",
        translit: "marHaban! ana-l-khiyaar. lawnii akhDar, wa-jismii Tawiil.",
        en: "Hello! I'm the cucumber. I am green, and my body is long.",
      },
      {
        ar: "أَنْمُو عَلَى نَبْتَةٍ تَزْحَفُ عَلَى الْأَرْضِ. أَبْدَأُ مِنْ زَهْرَةٍ صَفْرَاءَ.",
        translit: "anmuu ʿalaa nabta tazHafu ʿala-l-arD. abda'u min zahra Safraa'.",
        en: "I grow on a plant that creeps along the ground. I start from a yellow flower.",
      },
      {
        ar: "اُنْظُرْ! فِي دَاخِلِي مَاءٌ كَثِيرٌ وَبُذُورٌ طَرِيَّةٌ.",
        translit: "unZur! fii daakhilii maa' kathiir wa-budhuur Tariyya.",
        en: "Look! Inside me there is a lot of water and soft seeds.",
      },
      {
        ar: "أُسَاعِدُكَ فِي الْيَوْمِ الْحَارِّ. أُعْطِي جِسْمَكَ الْمَاءَ.",
        translit: "usaaʿiduka fi-l-yawmi-l-Haarr. uʿTii jismaka-l-maa'.",
        en: "I help you on a hot day. I give your body water.",
      },
      {
        ar: "طَعْمِي خَفِيفٌ وَمُنْعِشٌ. قَرْمِشْنِي وَأَنَا بَارِدٌ!",
        translit: "Taʿmii khafiif wa-munʿish. qarmishnii wa-ana baarid!",
        en: "I taste light and fresh. Crunch me while I'm cold!",
      },
      {
        ar: "سَلَطَةُ الْخِيَارِ بِالزَّبَادِي.\nاِغْسِلِ الْخِيَارَ.\nقَطِّعْهُ مَعَ مَامَا أَوْ بَابَا.\nاِخْلِطْهُ بِالزَّبَادِي وَالنَّعْنَاعِ، ثُمَّ ذُقْ!",
        translit: "salaTatu-l-khiyaari bi-z-zabaadii.\nighsili-l-khiyaar.\nqaTTiʿhu maʿa maamaa aw baabaa.\nikhliThu bi-z-zabaadii wa-n-naʿnaaʿ, thumma dhuq!",
        en: "Cucumber and yoghurt salad.\nWash the cucumber.\nCut it up with mama or baba.\nMix it with yoghurt and mint, then taste!",
      },
    ],
  },
  {
    slug: "potato",
    nameAr: "بَطَاطِس",
    nameEn: "Potato",
    translit: "baTaaTis",
    also: ["بطاطا"],
    pages: [
      {
        ar: "مَرْحَبًا! أَنَا الْبَطَاطِسُ. لَوْنِي بُنِّيٌّ، وَجِسْمِي مُدَوَّرٌ.",
        translit: "marHaban! ana-l-baTaaTis. lawnii bunniyy, wa-jismii mudawwar.",
        en: "Hello! I'm the potato. I am brown, and my body is round.",
      },
      {
        ar: "أَنْمُو تَحْتَ التُّرَابِ مَعَ إِخْوَتِي. كُلُّنَا مِنْ نَبْتَةٍ وَاحِدَةٍ.",
        translit: "anmuu taHta-t-turaabi maʿa ikhwatii. kullunaa min nabta waaHida.",
        en: "I grow under the soil with my brothers and sisters. We all come from one plant.",
      },
      {
        ar: "اُنْظُرْ! فِي دَاخِلِي لَوْنٌ أَصْفَرُ فَاتِحٌ. لَا بُذُورَ عِنْدِي!",
        translit: "unZur! fii daakhilii lawn aSfar faatiH. laa budhuura ʿindii!",
        en: "Look! Inside I am pale yellow. I have no seeds!",
      },
      {
        ar: "أُسَاعِدُكَ عَلَى اللَّعِبِ. أُعْطِي جِسْمَكَ الطَّاقَةَ.",
        translit: "usaaʿiduka ʿala-l-laʿib. uʿTii jismaka-T-Taaqa.",
        en: "I help you play. I give your body energy.",
      },
      {
        ar: "طَعْمِي لَطِيفٌ. أَصِيرُ طَرِيَّةً بَعْدَ الطَّبْخِ.",
        translit: "Taʿmii laTiif. aSiiru Tariyya baʿda-T-Tabkh.",
        en: "I taste mild. I turn soft when I'm cooked.",
      },
      {
        ar: "الْبَطَاطِسُ بِالزَّعْتَرِ.\nاِغْسِلِ الْبَطَاطِسَ.\nأَضِفْ زَيْتَ الزَّيْتُونِ وَالزَّعْتَرَ.\nاِشْوِهَا مَعَ مَامَا أَوْ بَابَا، ثُمَّ ذُقْ!",
        translit: "al-baTaaTisu bi-z-zaʿtar.\nighsili-l-baTaaTis.\naDif zayta-z-zaytuuni wa-z-zaʿtar.\nishwihaa maʿa maamaa aw baabaa, thumma dhuq!",
        en: "Potatoes with zaatar.\nWash the potatoes.\nAdd olive oil and zaatar.\nRoast them with mama or baba, then taste!",
      },
    ],
  },
  {
    slug: "onion",
    nameAr: "بَصَل",
    nameEn: "Onion",
    translit: "baSal",
    also: [],
    pages: [
      {
        ar: "مَرْحَبًا! أَنَا الْبَصَلُ. لَوْنِي ذَهَبِيٌّ، وَثَوْبِي رَقِيقٌ.",
        translit: "marHaban! ana-l-baSal. lawnii dhahabiyy, wa-thawbii raqiiq.",
        en: "Hello! I'm the onion. I am golden, and my coat is thin.",
      },
      {
        ar: "أَنْمُو وَنِصْفِي تَحْتَ التُّرَابِ. أَوْرَاقِي خَضْرَاءُ وَطَوِيلَةٌ.",
        translit: "anmuu wa-niSfii taHta-t-turaab. awraaqii khaDraa' wa-Tawiila.",
        en: "I grow with half of me under the soil. My leaves are green and long.",
      },
      {
        ar: "اُنْظُرْ! فِي دَاخِلِي طَبَقَةٌ تَحْتَ طَبَقَةٍ تَحْتَ طَبَقَةٍ.",
        translit: "unZur! fii daakhilii Tabaqa taHta Tabaqa taHta Tabaqa.",
        en: "Look! Inside me there is a layer under a layer under a layer.",
      },
      {
        ar: "أُسَاعِدُ بَطْنَكَ. أُطْعِمُ الْبَكْتِيرِيَا النَّافِعَةَ فِيهِ.",
        translit: "usaaʿidu baTnak. uTʿimu-l-baktiiriya-n-naafiʿata fiih.",
        en: "I help your tummy. I feed the good bacteria in it.",
      },
      {
        ar: "طَعْمِي قَوِيٌّ. أَصِيرُ حُلْوًا بَعْدَ الطَّبْخِ.",
        translit: "Taʿmii qawiyy. aSiiru Hulwan baʿda-T-Tabkh.",
        en: "I taste strong. I turn sweet when I'm cooked.",
      },
      {
        ar: "الْمُجَدَّرَةُ بِالْبَصَلِ.\nاِغْسِلِ الْعَدَسَ وَالْأَرُزَّ.\nاُطْبُخْهُمَا مَعَ مَامَا أَوْ بَابَا.\nزَيِّنِ الطَّبَقَ بِالْبَصَلِ الذَّهَبِيِّ، ثُمَّ ذُقْ!",
        translit: "al-mujaddaratu bi-l-baSal.\nighsili-l-ʿadasa wa-l-aruzz.\nuTbukhhumaa maʿa maamaa aw baabaa.\nzayyini-T-Tabaqa bi-l-baSali-dh-dhahabiyy, thumma dhuq!",
        en: "Mujaddara with onions.\nWash the lentils and the rice.\nCook them with mama or baba.\nTop the dish with golden onions, then taste!",
      },
    ],
  },
  {
    slug: "aubergine",
    nameAr: "بَاذِنْجَان",
    nameEn: "Aubergine",
    translit: "baadhinjaan",
    also: [],
    pages: [
      {
        ar: "مَرْحَبًا! أَنَا الْبَاذِنْجَانُ. لَوْنِي بَنَفْسَجِيٌّ، وَقُبَّعَتِي خَضْرَاءُ.",
        translit: "marHaban! ana-l-baadhinjaan. lawnii banafsajiyy, wa-qubbaʿatii khaDraa'.",
        en: "Hello! I'm the aubergine. I am purple, and my hat is green.",
      },
      {
        ar: "أَنْمُو عَلَى شُجَيْرَةٍ صَغِيرَةٍ. أَبْدَأُ مِنْ زَهْرَةٍ بَنَفْسَجِيَّةٍ.",
        translit: "anmuu ʿalaa shujayra Saghiira. abda'u min zahra banafsajiyya.",
        en: "I grow on a small bush. I start from a purple flower.",
      },
      {
        ar: "اُنْظُرْ! فِي دَاخِلِي قَلْبٌ أَبْيَضُ كَالْإِسْفَنْجِ، وَبُذُورٌ صَغِيرَةٌ.",
        translit: "unZur! fii daakhilii qalb abyaD ka-l-isfanj, wa-budhuur Saghiira.",
        en: "Look! Inside me there is a white heart like a sponge, and tiny seeds.",
      },
      {
        ar: "أُسَاعِدُ بَطْنَكَ. فِيَّ أَلْيَافٌ تُحَرِّكُ الطَّعَامَ فِيهِ.",
        translit: "usaaʿidu baTnak. fiyya alyaaf tuHarriku-T-Taʿaama fiih.",
        en: "I help your tummy. I have fibre that keeps food moving through it.",
      },
      {
        ar: "طَعْمِي لَذِيذٌ بَعْدَ الشَّيِّ. أَذُوبُ فِي فَمِكَ!",
        translit: "Taʿmii ladhiidh baʿda-sh-shayy. adhuubu fii famik!",
        en: "I taste delicious when I'm roasted. I melt in your mouth!",
      },
      {
        ar: "مُتَبَّلُ الْبَاذِنْجَانِ.\nاِغْسِلِ الْبَاذِنْجَانَ.\nاِشْوِهِ وَقَشِّرْهُ مَعَ مَامَا أَوْ بَابَا.\nاُهْرُسْهُ مَعَ الطَّحِينَةِ، ثُمَّ ذُقْ!",
        translit: "mutabbalu-l-baadhinjaan.\nighsili-l-baadhinjaan.\nishwihi wa-qashshirhu maʿa maamaa aw baabaa.\nuhrus-hu maʿa-T-TaHiina, thumma dhuq!",
        en: "Aubergine mutabbal.\nWash the aubergine.\nRoast and peel it with mama or baba.\nMash it with tahini, then taste!",
      },
    ],
  },
  {
    slug: "pepper",
    nameAr: "فِلْفِل",
    nameEn: "Pepper",
    translit: "filfil",
    also: ["فليفلة"],
    pages: [
      {
        ar: "مَرْحَبًا! أَنَا الْفِلْفِلُ. أَلْوَانِي كَثِيرَةٌ: أَخْضَرُ وَأَصْفَرُ وَأَحْمَرُ.",
        translit: "marHaban! ana-l-filfil. alwaanii kathiira: akhDar wa-aSfar wa-aHmar.",
        en: "Hello! I'm the pepper. I have many colours: green, yellow and red.",
      },
      {
        ar: "أَنْمُو عَلَى شُجَيْرَةٍ صَغِيرَةٍ. أَكُونُ أَخْضَرَ، ثُمَّ أَصِيرُ أَحْمَرَ.",
        translit: "anmuu ʿalaa shujayra Saghiira. akuunu akhDar, thumma aSiiru aHmar.",
        en: "I grow on a small bush. First I am green, then I turn red.",
      },
      {
        ar: "اُنْظُرْ! فِي دَاخِلِي غُرْفَةٌ فَارِغَةٌ وَبُذُورٌ بَيْضَاءُ.",
        translit: "unZur! fii daakhilii ghurfa faarigha wa-budhuur bayDaa'.",
        en: "Look! Inside me there is an empty room and white seeds.",
      },
      {
        ar: "أُسَاعِدُ جِسْمَكَ. عِنْدِي مِنْ فِيتَامِينِ سِي أَكْثَرُ مِمَّا فِي الْبُرْتُقَالِ!",
        translit: "usaaʿidu jismak. ʿindii min fiitaamiin sii aktharu mimmaa fi-l-burtuqaal!",
        en: "I help your body. I have more vitamin C than an orange!",
      },
      {
        ar: "طَعْمِي حُلْوٌ، وَلَسْتُ حَارًّا. قَرْمِشْنِي بِأَسْنَانِكَ!",
        translit: "Taʿmii Hulw, wa-lastu Haarran. qarmishnii bi-asnaanik!",
        en: "I taste sweet, and I'm not hot. Crunch me with your teeth!",
      },
      {
        ar: "الْفِلْفِلُ الْمَحْشُوُّ.\nاِغْسِلِ الْفِلْفِلَ، وَافْتَحْهُ مَعَ مَامَا أَوْ بَابَا.\nاُحْشُهُ بِالْأَرُزِّ.\nاُطْبُخْهُ مَعَ الْكِبَارِ، ثُمَّ ذُقْ!",
        translit: "al-filfilu-l-maHshuww.\nighsili-l-filfil, wa-ftaHhu maʿa maamaa aw baabaa.\nuHshuhu bi-l-aruzz.\nuTbukhhu maʿa-l-kibaar, thumma dhuq!",
        en: "Stuffed peppers.\nWash the peppers, and open them with mama or baba.\nFill them with rice.\nCook them with a grown-up, then taste!",
      },
    ],
  },
  {
    slug: "peas",
    nameAr: "بَازِلَّاء",
    nameEn: "Peas",
    translit: "baazillaa'",
    also: ["بسلة"],
    pages: [
      {
        ar: "مَرْحَبًا! أَنَا الْبَازِلَّاءُ. لَوْنِي أَخْضَرُ، وَحَبَّاتِي مُدَوَّرَةٌ.",
        translit: "marHaban! ana-l-baazillaa'. lawnii akhDar, wa-Habbaatii mudawwara.",
        en: "Hello! We're the peas. We are green, and we are round.",
      },
      {
        ar: "أَنْمُو عَلَى نَبْتَةٍ تَتَسَلَّقُ. بَيْتِي أَخْضَرُ، وَاسْمُهُ الْقَرْنُ.",
        translit: "anmuu ʿalaa nabta tatasallaq. baytii akhDar, wa-smuhu-l-qarn.",
        en: "We grow on a plant that climbs. Our home is green, and it is called a pod.",
      },
      {
        ar: "اُنْظُرْ! فِي دَاخِلِ بَيْتِي حَبَّاتٌ كَثِيرَةٌ فِي صَفٍّ وَاحِدٍ.",
        translit: "unZur! fii daakhili baytii Habbaat kathiira fii Saff waaHid.",
        en: "Look! Inside our home there are many peas in one row.",
      },
      {
        ar: "أُسَاعِدُكَ لِتَكْبَرَ. فِيَّ بُرُوتِينٌ يَبْنِي جِسْمَكَ.",
        translit: "usaaʿiduka li-takbar. fiyya buruutiin yabnii jismak.",
        en: "We help you grow. We have protein, which builds your body.",
      },
      {
        ar: "طَعْمِي حُلْوٌ. حَبَّاتِي تُفَرْقِعُ فِي فَمِكَ!",
        translit: "Taʿmii Hulw. Habbaatii tufarqiʿu fii famik!",
        en: "We taste sweet. We pop in your mouth!",
      },
      {
        ar: "الْأَرُزُّ بِالْبَازِلَّاءِ.\nأَخْرِجِ الْبَازِلَّاءَ مِنْ قُرُونِهَا.\nاُطْبُخْهَا بِالْأَرُزِّ مَعَ مَامَا أَوْ بَابَا.\nاِمْلَأْ صَحْنَكَ، ثُمَّ ذُقْ!",
        translit: "al-aruzzu bi-l-baazillaa'.\nakhriji-l-baazillaa'a min quruunihaa.\nuTbukhhaa bi-l-aruzzi maʿa maamaa aw baabaa.\nimla' SaHnak, thumma dhuq!",
        en: "Rice with peas.\nTake the peas out of their pods.\nCook them with rice, with mama or baba.\nFill your plate, then taste!",
      },
    ],
  },
];

/** The name with its article and without vowel marks, for titles and labels. */
export const vegetableTitleAr = (v: Vegetable) => `ال${v.nameAr.replace(/[\u064B-\u0652\u0670]/g, "")}`;
