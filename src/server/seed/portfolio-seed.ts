import type {
  HomeContent,
  NoteDetail,
  NowEntry,
  ProjectDetail,
  ProjectSummary,
} from "@/domain/content/types";

const vmProject: ProjectSummary = {
  id: "vm-panel",
  title: "VM Panel",
  slug: "vm-panel",
  summary:
    "A virtual-machine management panel with multi-node support, built and refined as a practical hosting project.",
  status: "in_progress",
  category: "Infrastructure",
  startDateLabel: "May 2026",
  technologies: [],
  isFeatured: true,
  publicationStatus: "published",
};

export const portfolioProjectDetails: ProjectDetail[] = [
  {
    ...vmProject,
    subtitle: "Multi-node virtual-machine management, built through hands-on learning.",
    problem:
      "Managing virtual machines across multiple nodes requires a clear and practical control experience.",
    solution:
      "VM Panel is a virtual-machine management panel designed around multi-node support and continued improvement through use.",
    contribution:
      "This is the first project of its kind that I have built, and I am developing it through practical iteration.",
    features: [],
    links: [],
    gallery: [],
    relatedProjects: [],
  },
];

export const portfolioSeed: HomeContent = {
  profile: {
    displayName: "Mitul",
    fullName: "Md. Musaddique Alam Khandaker",
    headline: "Student developer building across software, AI and infrastructure.",
    summary:
      "I learn by building practical software, exploring AI applications, and understanding the infrastructure that keeps systems running.",
    location: "Dhaka, Bangladesh",
    email: "mitul.khandaker123@gmail.com",
    currentFocus: "AI applications, software development and Linux infrastructure",
    links: [
      {
        id: "github",
        label: "GitHub",
        href: "https://github.com/Mitul636",
        kind: "github",
        isPublic: true,
      },
      {
        id: "email",
        label: "Email",
        href: "mailto:mitul.khandaker123@gmail.com",
        kind: "email",
        isPublic: true,
      },
    ],
  },
  projects: [vmProject],
  featuredProjects: [vmProject],
  focusAreas: [
    {
      id: "software-web",
      index: "01",
      title: "Software & web development",
      description:
        "Turning ideas and learning goals into useful, understandable software experiences.",
      details: ["Problem solving", "Independent learning"],
    },
    {
      id: "ai-applications",
      index: "02",
      title: "AI-powered applications",
      description:
        "Exploring generative AI and model integration through practical, responsible experiments.",
      details: ["Generative AI", "AI applications"],
    },
    {
      id: "infrastructure",
      index: "03",
      title: "Linux & infrastructure",
      description:
        "Understanding virtual machines, hosting environments, and server administration hands-on.",
      details: ["Linux", "VPS", "Web hosting"],
    },
    {
      id: "automation",
      index: "04",
      title: "Automation & APIs",
      description:
        "Reducing repetitive work and connecting tools through focused automation and API integration.",
      details: ["API integration", "Automation", "DevOps"],
    },
  ],
  experience: [
    {
      id: "tigerhost",
      organization: "TigerHost",
      role: "Owner & Developer",
      kind: "work",
      description:
        "Delivering VPS, game server, bot hosting, and web hosting services while managing the business and its Linux-based infrastructure.",
    },
    {
      id: "void-host",
      organization: "Void Host",
      role: "Co-Owner",
      kind: "affiliation",
      dateLabel: "September 2026 — Present",
    },
    {
      id: "hynexcloud",
      organization: "HynexCloud",
      role: "Partner & Provider",
      kind: "affiliation",
      dateLabel: "April 2026 — Present",
    },
  ],
  education: [
    {
      id: "government-laboratory-high-school-college",
      institution: "Government Laboratory High School & College",
      level: "Entering Class 8",
      field: "General Education",
      location: "Dhaka, Bangladesh",
      dateLabel: "June 2019 — Present",
      isCurrent: true,
    },
  ],
  certifications: [
    {
      id: "cyber-security",
      title: "Introduction to Cyber Security",
      issuer: "Simplilearn",
      issuedLabel: "December 2026",
      credentialId: "11145582",
    },
    {
      id: "generative-ai-studio",
      title: "Introduction to Generative AI Studio",
      issuer: "Simplilearn",
      issuedLabel: "December 2026",
      credentialId: "11142544",
    },
    {
      id: "copilot-prompt-engineering",
      title: "Introduction to Prompt Engineering with GitHub Copilot",
      issuer: "Simplilearn",
      issuedLabel: "December 2026",
      credentialId: "11140624",
    },
  ],
  skills: [],
  hasPublicResume: false,
  resumeVariants: [],
};

export const portfolioNowEntries: NowEntry[] = [
  {
    id: "vm-panel",
    title: "Building VM Panel",
    summary:
      "Continuing a virtual-machine management panel with multi-node support, refining it through practical iteration.",
    category: "building",
    status: "current",
  },
  {
    id: "hosting-infrastructure",
    title: "Running hosting infrastructure",
    summary:
      "Operating Linux-based VPS, game server, and bot hosting services while keeping the underlying systems documented and reliable.",
    category: "working",
    status: "current",
  },
];

export const portfolioNotes: NoteDetail[] = [];
