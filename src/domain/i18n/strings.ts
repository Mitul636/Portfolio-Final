export type Locale = "en" | "bn";

export const localeCookieName = "portfolio-locale";

export interface UiStrings {
  navigation: {
    home: string;
    about: string;
    work: string;
    now: string;
    notes: string;
    experience: string;
    certificates: string;
    contact: string;
    search: string;
    timeline: string;
  };
  actions: {
    resume: string;
    downloadResume: string;
    readMore: string;
    switchLanguage: string;
    search: string;
  };
  labels: {
    publishedProjects: string;
    publishedNotes: string;
    publishedSkills: string;
    noResults: string;
    searchPlaceholder: string;
    learningTimeline: string;
  };
}

const english: UiStrings = {
  navigation: {
    home: "Home",
    about: "About",
    work: "Work",
    now: "Now",
    notes: "Notes",
    experience: "Experience",
    certificates: "Certificates",
    contact: "Contact",
    search: "Search",
    timeline: "Timeline",
  },
  actions: {
    resume: "Résumé",
    downloadResume: "Download résumé",
    readMore: "Read more",
    switchLanguage: "Switch language",
    search: "Search",
  },
  labels: {
    publishedProjects: "Published projects",
    publishedNotes: "Published notes",
    publishedSkills: "Published skills",
    noResults: "No published content matched that search.",
    searchPlaceholder: "Search projects, notes, and skills",
    learningTimeline: "Learning timeline",
  },
};

const bangla: UiStrings = {
  navigation: {
    home: "হোম",
    about: "পরিচিতি",
    work: "কাজ",
    now: "এখন",
    notes: "নোট",
    experience: "অভিজ্ঞতা",
    certificates: "সার্টিফিকেট",
    contact: "যোগাযোগ",
    search: "খুঁজুন",
    timeline: "সময়রেখা",
  },
  actions: {
    resume: "রিজিউমে",
    downloadResume: "রিজিউমে ডাউনলোড করুন",
    readMore: "আরও পড়ুন",
    switchLanguage: "ভাষা পরিবর্তন করুন",
    search: "খুঁজুন",
  },
  labels: {
    publishedProjects: "প্রকাশিত প্রকল্প",
    publishedNotes: "প্রকাশিত নোট",
    publishedSkills: "প্রকাশিত দক্ষতা",
    noResults: "এই অনুসন্ধানে কোনো প্রকাশিত বিষয় পাওয়া যায়নি।",
    searchPlaceholder: "প্রকল্প, নোট, এবং দক্ষতা খুঁজুন",
    learningTimeline: "শেখার সময়রেখা",
  },
};

export function getUiStrings(locale: Locale): UiStrings {
  return locale === "bn" ? bangla : english;
}

export function isLocale(value: string | undefined | null): value is Locale {
  return value === "en" || value === "bn";
}
