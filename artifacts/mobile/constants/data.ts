/**
 * Static content for Ramadan Companion: checklists, deeds, links and tips.
 */

export type Gender = 'male' | 'female';

export type Category =
  | 'spiritual'
  | 'health'
  | 'finance'
  | 'planning'
  | 'family'
  | 'learning'
  | 'home'
  | 'women';

export interface LinkRef {
  label: string;
  url: string;
}

export const LINKS = {
  charity: { label: 'LaunchGood', url: 'https://www.launchgood.com' },
  quran: { label: 'Quran.com', url: 'https://quran.com' },
  tarteel: { label: 'Tarteel', url: 'https://tarteel.ai/' },
  prayer: {
    label: 'Prayer Times',
    url: 'https://www.islamicfinder.org/prayer-times/',
  },
  lectures: {
    label: 'Lectures',
    url: 'https://www.youtube.com/results?search_query=islamic+lecture',
  },
  hadith: { label: 'Sunnah.com', url: 'https://sunnah.com' },
  hisnulMuslim: { label: 'Hisnul Muslim', url: 'https://sunnah.com/hisn' },
  muslimPro: { label: 'Muslim Pro', url: 'https://www.muslimpro.com/' },
} satisfies Record<string, LinkRef>;

export interface ReadinessItem {
  id: string;
  priority: number;
  title: string;
  description: string;
  category: Category;
  femaleOnly?: boolean;
  links?: LinkRef[];
}

export const BASELINE_ITEMS: ReadinessItem[] = [
  {
    id: 'intention',
    priority: 1,
    title: 'Set Your Intention & Goals',
    description:
      "Decide spiritual and personal goals (Qur'an completion, extra prayers, charity)",
    category: 'spiritual',
    links: [LINKS.quran],
  },
  {
    id: 'health',
    priority: 2,
    title: 'Health Consultation',
    description:
      'Consult doctor if you have any health conditions or take daily medications',
    category: 'health',
  },
  {
    id: 'exemptions',
    priority: 3,
    title: 'Fasting Guidance & Make-up Planning',
    description:
      'Review what applies to you with a trusted source, then plan any make-up days if needed',
    category: 'planning',
  },
  {
    id: 'zakat',
    priority: 4,
    title: 'Calculate & Schedule Zakat/Zakatul Fitr',
    description:
      'Work out amounts, set payment dates, and choose beneficiaries',
    category: 'finance',
    links: [LINKS.charity],
  },
  {
    id: 'schedule',
    priority: 5,
    title: "Prayer & Qur'an Schedule",
    description:
      "Plan daily prayers, taraweeh routine, and realistic Qur'an reading goals",
    category: 'spiritual',
    links: [LINKS.quran, LINKS.tarteel, LINKS.prayer],
  },
  {
    id: 'prayer-times',
    priority: 6,
    title: 'Get Prayer Times & Alarms',
    description:
      'Download prayer app, get mosque timetable, and set suhoor/iftar alarms',
    category: 'planning',
    links: [LINKS.prayer],
  },
  {
    id: 'employer',
    priority: 7,
    title: 'Notify Your Employer',
    description:
      'Request shifts/leave and set clear availability expectations',
    category: 'planning',
  },
  {
    id: 'meals',
    priority: 8,
    title: 'Plan Meals & Shopping',
    description:
      'Plan balanced suhoor/iftar menus and complete grocery shopping early',
    category: 'health',
  },
  {
    id: 'sleep',
    priority: 9,
    title: 'Sleep & Energy Management',
    description:
      'Plan sleep windows and nap schedule to manage energy throughout the month',
    category: 'health',
  },
  {
    id: 'family',
    priority: 10,
    title: 'Family Arrangements',
    description:
      'Plan family outings, iftar hosting and family get-togethers',
    category: 'family',
  },
  {
    id: 'finances',
    priority: 11,
    title: 'Automate Finances & Donations',
    description:
      'Set up bill payments and automate charitable spending to reduce stress',
    category: 'finance',
    links: [LINKS.charity],
  },
  {
    id: 'worship-space',
    priority: 12,
    title: 'Prepare Home Worship Space',
    description: "Clean, arrange prayer mat, Qur'an, and comfortable seating",
    category: 'home',
  },
  {
    id: 'learning',
    priority: 13,
    title: 'Learning Resources & Study',
    description: 'Schedule dedicated learning time including lectures',
    category: 'learning',
    links: [LINKS.lectures, LINKS.hadith],
  },
  {
    id: 'personal',
    priority: 14,
    title: 'Personal Preparations',
    description:
      'Gather comfortable prayer clothes, Eid clothes and shoes, prayer mat, water bottles, and personal items',
    category: 'home',
  },
  {
    id: 'post-ramadan',
    priority: 15,
    title: 'Post-Ramadan Plan',
    description:
      "Decide which habits to maintain (daily Qur'an, charity) beyond Ramadan",
    category: 'spiritual',
  },
  {
    id: 'itikaf',
    priority: 16,
    title: "I'tikaf Plans",
    description:
      "Decide where to perform your I'tikaf and book your annual leave in good time",
    category: 'planning',
  },
  {
    id: 'ramadan-budget',
    priority: 17,
    title: 'Set a Ramadan Budget',
    description:
      'Estimate food, giving and family costs, then choose a comfortable spending limit.',
    category: 'finance',
  },
  {
    id: 'simplify-commitments',
    priority: 18,
    title: 'Simplify Your Commitments',
    description:
      'Identify optional commitments you can pause or reduce to make more room in the month.',
    category: 'planning',
  },
  {
    id: 'share-household-responsibilities',
    priority: 19,
    title: 'Share Household Responsibilities',
    description:
      'Agree who can help with meals, chores or caring responsibilities before routines change.',
    category: 'family',
  },
  {
    id: 'digital-boundary',
    priority: 20,
    title: 'Set a Digital Boundary',
    description:
      'Choose one screen-time habit to reduce and protect time for worship, rest or family.',
    category: 'spiritual',
  },
];

export const FEMALE_ITEMS: ReadinessItem[] = [
  {
    id: 'cycle',
    priority: 21,
    title: 'Track Menstrual Cycle',
    description:
      'If useful, track your cycle and seek trusted guidance about any fasting plans',
    category: 'women',
    femaleOnly: true,
  },
  {
    id: 'repay-fasts',
    priority: 22,
    title: 'Make-up Fast Planning',
    description:
      'If make-up fasts apply to you, plan them with guidance you trust',
    category: 'women',
    femaleOnly: true,
  },
];

export function itemsForGender(gender: Gender): ReadinessItem[] {
  return gender === 'female'
    ? [...BASELINE_ITEMS, ...FEMALE_ITEMS]
    : BASELINE_ITEMS;
}

/** One general tip per category, shown as the "random tip". */
export const CATEGORY_TIPS: Record<Category, string[]> = {
  spiritual: [
    'Choose one small act of worship and make space for it regularly.',
    "Write your Ramadan intentions on a card and keep it where you pray.",
  ],
  health: [
    'Hydrate gradually between iftar and suhoor rather than all at once.',
    'Slow-release foods like oats and dates at suhoor help steady your energy.',
  ],
  finance: [
    'Set up a small automatic daily donation so you never miss the last ten nights.',
    'Calculate your zakat early so the last days of Ramadan stay calm.',
  ],
  planning: [
    'Block your calendar now for taraweeh and the last ten nights.',
    'Set suhoor alarms ten minutes earlier than you think you need.',
  ],
  family: [
    'Plan one shared family iftar a week with a short reminder afterwards.',
    'Give children a small Ramadan goal of their own to track with you.',
  ],
  learning: [
    'Pair one short lecture with your commute or evening walk.',
    'Choose one book of hadith or tafsir and read a little each day.',
  ],
  home: [
    'A tidy, quiet prayer corner makes it easier to linger after salah.',
    'Prepare Eid clothes before the last ten nights so your focus stays on worship.',
  ],
  women: [
    'If you are not fasting, you might choose to stay connected through dhikr, du\'a or charity.',
    'If useful, note expected cycle dates and seek guidance about any make-up fasts.',
  ],
};

/** Encouragement for everyday practice outside the Ramadan season */
export const YEAR_ROUND_TIPS: { category: Category; text: string }[] = [
  {
    category: 'spiritual',
    text: 'Choose one small act of worship you can keep up consistently, even on busy days.',
  },
  {
    category: 'health',
    text: 'A steady sleep routine can make it easier to protect time for prayer and reflection.',
  },
  {
    category: 'finance',
    text: 'Set aside a regular amount for sadaqah that feels sustainable for you.',
  },
  {
    category: 'planning',
    text: 'Choose a regular time for Qur’an reading and make it easy to return to tomorrow.',
  },
  {
    category: 'family',
    text: 'Share one act of kindness or a short reminder with someone close to you.',
  },
  {
    category: 'learning',
    text: 'Read a short passage with its meaning, then write down one thing you learned.',
  },
  {
    category: 'home',
    text: 'Keep your prayer space simple and ready, so it is easy to pause and pray.',
  },
];

const CATEGORY_SUGGESTIONS: Record<Category, string> = {
  spiritual:
    'Anchor this goal to an existing routine, such as right after Fajr or before sleep, so it happens without negotiation.',
  health:
    'Make one change this week, track how you feel, and build from there rather than overhauling everything.',
  finance:
    'Put the amounts and dates in writing today, then automate whatever you can so it happens on time.',
  planning:
    'Turn this into one concrete action with a date. A plan in the calendar beats a plan in your head.',
  family:
    'Share your plan with the family early so everyone can help and feel included.',
  learning:
    'Pick a fixed, short time slot each day. Fifteen focused minutes is better than an hour you keep postponing.',
  home: 'Set aside one short session this week to get it done, then keep it simple and ready.',
  women:
    'Track dates in advance and keep a simple log so make-up days are clear and manageable.',
};

/** Build a short tailored suggestion from the user's own notes. */
export function tailoredSuggestion(
  category: Category,
  challenges: string,
): string {
  const base = CATEGORY_SUGGESTIONS[category];
  const trimmed = challenges.trim();
  if (!trimmed) {
    return `Start with small, consistent steps. ${base}`;
  }
  const short =
    trimmed.length > 60 ? `${trimmed.slice(0, 60).trim()}...` : trimmed;
  return `Start with small consistent steps around your stated challenge ("${short}"). ${base}`;
}

export interface Deed {
  id: string;
  text: string;
  link?: LinkRef;
  /** Only counted during Ramadan (e.g. taraweeh) */
  ramadanOnly?: boolean;
  /** Only counted outside Ramadan (its year-round counterpart) */
  outsideRamadanOnly?: boolean;
}

export const DAILY_DEEDS: Deed[] = [
  { id: 'fajr', text: 'Got up for Fajr on time', link: LINKS.muslimPro },
  {
    id: 'morning-adhkaar',
    text: 'Performed the morning Adhkaar',
    link: LINKS.hisnulMuslim,
  },
  {
    id: 'salat',
    text: 'Made time for my daily prayers',
  },
  { id: 'sunnah-12', text: 'Prayed voluntary Sunnah prayers' },
  { id: 'juz', text: "Read at least 1 Juz of the Qur'an", link: LINKS.quran },
  {
    id: 'memorize',
    text: "Memorized a new Qur'anic verse",
    link: LINKS.tarteel,
  },
  {
    id: 'tafsir',
    text: "Read the Tafsir of one verse of the Qur'an",
    link: LINKS.quran,
  },
  {
    id: 'hadith',
    text: 'Read or memorized a new Hadith',
    link: LINKS.hadith,
  },
  {
    id: 'lecture',
    text: 'Listened to an Islamic lecture or joined a learning circle (Halqah)',
    link: LINKS.lectures,
  },
  { id: 'rare-sunnah', text: 'Practised a Sunnah I learned from a trusted source' },
  { id: 'dua-parents', text: "Made Du'a for parents" },
  { id: 'good-deed', text: 'Encouraged someone toward a good action' },
  { id: 'kinship', text: 'Strengthened ties of kinship' },
  { id: 'no-argue', text: 'Did not argue, nor backbite with anyone' },
  {
    id: 'charity',
    text: 'Gave charity (monetary or food)',
    link: LINKS.charity,
  },
  {
    id: 'environment',
    text: 'Preserved or removed a harm from the environment',
  },
  {
    id: 'salawaat',
    text: 'Made Salawaat upon Prophet Muhammad (PBUH)',
  },
  { id: 'tawbah', text: 'Made Tawbah and sought forgiveness' },
  {
    id: 'dua-muslims',
    text: "Made a special Du'a for Muslims (known or unknown)",
  },
  {
    id: 'evening-adhkaar',
    text: 'Recited the evening Adhkaar',
    link: LINKS.hisnulMuslim,
  },
  { id: 'taraweeh', text: "Prayed Taraweeh in Jama'ah", ramadanOnly: true },
  {
    id: 'qiyam',
    text: "Prayed Qiyam al-Layl or Witr before sleeping",
    outsideRamadanOnly: true,
  },
  { id: 'wudu', text: 'Made Wudu before going to sleep' },
  {
    id: 'sleep-dua',
    text: "Recited sleep Adhkaar/Du'a",
    link: LINKS.hisnulMuslim,
  },
  {
    id: 'mulk',
    text: 'Read Surah Al-Mulk',
    link: LINKS.quran,
  },
  { id: 'jannah', text: 'Asked Allah for Jannah and refuge from Jahannam' },
  { id: 'no-ill', text: 'Slept without ill feelings towards anyone' },
];

/** The daily deeds that apply on a given day, depending on whether it is Ramadan */
export function dailyDeedsFor(ramadan: boolean): Deed[] {
  return DAILY_DEEDS.filter((d) => (ramadan ? !d.outsideRamadanOnly : !d.ramadanOnly));
}

export const FRIDAY_DEEDS: Deed[] = [
  { id: 'kahf', text: 'Read Surah Kahf', link: LINKS.quran },
  { id: 'jumuah', text: "Arrived at Jum'ah before the start of Khutbah" },
  { id: 'fri-salawaat', text: 'Performed Salawaat upon the Prophet' },
  {
    id: 'fri-sunan',
    text: 'Reviewed a Friday practice with a trusted source',
  },
];

export const QUICK_RESOURCES: (LinkRef & {
  icon:
    | 'book-open'
    | 'clock'
    | 'heart'
    | 'play-circle'
    | 'bookmark'
    | 'shield'
    | 'smartphone';
  caption: string;
})[] = [
  { ...LINKS.quran, icon: 'book-open', caption: "Read & listen to the Qur'an" },
  { ...LINKS.tarteel, icon: 'book-open', caption: 'Qur’an recitation & memorisation practice' },
  { ...LINKS.prayer, icon: 'clock', caption: 'Local prayer timetable' },
  { ...LINKS.charity, icon: 'heart', caption: 'Give zakat & sadaqah' },
  { ...LINKS.hadith, icon: 'bookmark', caption: 'Hadith collections' },
  {
    ...LINKS.hisnulMuslim,
    icon: 'shield',
    caption: 'Daily adhkaar & du\'as',
  },
  {
    ...LINKS.muslimPro,
    icon: 'smartphone',
    caption: 'Prayer times by location',
  },
  { ...LINKS.lectures, icon: 'play-circle', caption: 'Islamic lectures' },
];

/** Readiness items grouped into three chapters for the guided path. */
export interface Chapter {
  id: 'heart' | 'body' | 'life';
  title: string;
  caption: string;
  categories: Category[];
  /** Shown when every step in the chapter is complete */
  doneTitle: string;
  doneText: string;
}

export const CHAPTERS: Chapter[] = [
  {
    id: 'heart',
    title: 'Make room in your heart',
    caption: 'Intention, worship & learning',
    categories: ['spiritual', 'learning'],
    doneTitle: 'Your heart is ready',
    doneText: 'Your intentions are set and your worship is planned. May Allah make it easy.',
  },
  {
    id: 'body',
    title: 'Care for your body',
    caption: 'Health, nourishment & rest',
    categories: ['health', 'women'],
    doneTitle: 'Your body is cared for',
    doneText: 'Health, meals and rest are planned, so your energy can go into worship.',
  },
  {
    id: 'life',
    title: 'Get home, family and finances ready',
    caption: 'Planning, responsibilities and giving',
    categories: ['planning', 'finance', 'family', 'home'],
    doneTitle: 'Your days are in order',
    doneText: 'Home, family, work and giving are arranged. Now the month can be about Allah.',
  },
];

/**
 * Expected first day of Ramadan (local calendar). Dates follow the
 * astronomical calendar and can shift by a day with local moon sighting.
 */
export const RAMADAN_STARTS: { hijri: number; start: string }[] = [
  { hijri: 1447, start: '2026-02-18' },
  { hijri: 1448, start: '2027-02-08' },
  { hijri: 1449, start: '2028-01-28' },
  { hijri: 1450, start: '2029-01-16' },
  { hijri: 1451, start: '2030-01-06' },
];

export const RAMADAN_DAYS = 30;

/** Number of fasts in the Ramadan log; the 30th depends on the moon. */
export const LAST_TEN_FROM = 21;

/** Readiness steps that show the fasting log's make-up count */
export const MAKEUP_ITEM_IDS = ['exemptions', 'repay-fasts'];

export type FastStatus = 'fasted' | 'missed' | 'excused';
