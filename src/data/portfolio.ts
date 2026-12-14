export type ModelId =
  | "gearbox-assy"
  | "2cylinder-engine"
  | "reciprocating-saw"
  | "chronograph-watch";

export interface ModelSpec {
  id: ModelId;
  indexLabel: string;
  shortLabel: string;
  mobileTabLabel: string;
  stageLabelDesktop: string;
  stageLabelMobile: string;
  glbUrl: string;
  fallbackDarkPng: string;
  fallbackLightPng: string;
  fallbackDarkGif: string;
  fallbackLightGif: string;
  elev: number;
  azim: number;
  zoom: number;
  trisLabel: string;
  caption: string;
}

export interface PlateSpec {
  id: string;
  fig: string;
  src: string;
  alt: string;
  caption: string;
  mobileCaption: string;
  aspect?: string;
}

export interface ProjectSpecBlock {
  heading: string;
  body: string;
}

export interface ProjectRecord {
  slug: string;
  code: string;
  dates: string;
  metaLine: string;
  mobileMetaLine: string;
  title: string;
  summary: string;
  mobileSummary: string;
  stack: string;
  externalLinks: { label: string; href: string }[];
  homeVisual:
    | { kind: "model"; modelId: ModelId; caption: string }
    | { kind: "plates"; plates: [PlateSpec, PlateSpec] };
  fullPageVisual:
    | { kind: "model"; modelId: ModelId; caption: string }
    | { kind: "plates"; plates: [PlateSpec, PlateSpec] };
  specBlocks: ProjectSpecBlock[];
  documentaryPlates: [PlateSpec, PlateSpec];
  drawerSummary: string;
  drawerSections: ProjectSpecBlock[];
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  dates: string;
  summary: string;
  bullets: string[];
}

export interface ContactRow {
  label: string;
  value: string;
  href: string;
  glyph: "↗" | "↓";
  external?: boolean;
  download?: boolean;
  highlight?: boolean;
}

export const PROFILE = {
  name: "Chris Udonsi",
  roleLine: "Computer Engineering Student | Product Engineer Intern Applicant",
  eyebrow: "COMPUTER ENGINEERING · COVENANT UNIVERSITY (EXPECTED 2027) · CGPA 4.62 / 5.0",
  eyebrowMobile: "COMPUTER ENG · COVENANT UNIV. · CGPA 4.62 / 5.0",
  headline: "Software, embedded firmware, and physical hardware.",
  bio: "First Class Computer Engineering student (CGPA 4.62/5.0) building across full-stack TypeScript (Next.js, Node.js, PostgreSQL), embedded C/C++ firmware, and physical hardware.",
  bioMobile: "Full-stack TypeScript (Next.js, Node.js, PostgreSQL), embedded C/C++ firmware, and physical hardware.",
  email: "chrisudonsi@gmail.com",
  phoneDisplay: "+234 811 803 3814",
  phoneHref: "tel:+2348118033814",
  location: "Lagos, Nigeria",
  githubUrl: "https://github.com/npc-chris",
  githubDisplay: "github.com/npc-chris",
  linkedinUrl: "https://linkedin.com/in/chris-udonsi-a75a30244",
  linkedinDisplay: "linkedin.com/in/chris-udonsi-a75a30244",
  linkedinShort: "linkedin.com/in/chris-udonsi",
  cvUrl: "/Chris_Udonsi_CV.pdf",
  cvFilename: "Chris_Udonsi_CV.pdf",
};

export const MODELS: ModelSpec[] = [
  {
    id: "gearbox-assy",
    indexLabel: "01",
    shortLabel: "Gearbox",
    mobileTabLabel: "01 Gearbox",
    stageLabelDesktop: "01 / GEARBOXASSY.GLB",
    stageLabelMobile: "01 / GEARBOX",
    glbUrl: "/models/GearboxAssy.glb",
    fallbackDarkPng: "/ascii/gearbox-assy-dark.png",
    fallbackLightPng: "/ascii/gearbox-assy.png",
    fallbackDarkGif: "/ascii/gearbox-assy-ascii-dark.gif",
    fallbackLightGif: "/ascii/gearbox-assy-ascii.gif",
    elev: 0.48,
    azim: 0.88,
    zoom: 1.85,
    trisLabel: "646k tris",
    caption: "GearboxAssy.glb · 646k tris · drag canvas to orbit",
  },
  {
    id: "2cylinder-engine",
    indexLabel: "02",
    shortLabel: "2-Cyl Engine",
    mobileTabLabel: "02 Engine",
    stageLabelDesktop: "02 / 2CYLINDERENGINE.GLB",
    stageLabelMobile: "02 / 2CYL ENGINE",
    glbUrl: "/models/2CylinderEngine.glb",
    fallbackDarkPng: "/ascii/2cylinder-engine-dark.png",
    fallbackLightPng: "/ascii/2cylinder-engine.png",
    fallbackDarkGif: "/ascii/2cylinder-engine-ascii-dark.gif",
    fallbackLightGif: "/ascii/2cylinder-engine-ascii.gif",
    elev: 0.44,
    azim: 0.78,
    zoom: 1.8,
    trisLabel: "121k tris",
    caption: "Interactive 3D CAD mesh rendered to ASCII · facility marketplace centerpiece",
  },
  {
    id: "reciprocating-saw",
    indexLabel: "03",
    shortLabel: "Recip. Saw",
    mobileTabLabel: "03 Saw",
    stageLabelDesktop: "03 / RECIPROCATINGSAW.GLB",
    stageLabelMobile: "03 / RECIP. SAW",
    glbUrl: "/models/ReciprocatingSaw.glb",
    fallbackDarkPng: "/ascii/reciprocating-saw-dark.png",
    fallbackLightPng: "/ascii/reciprocating-saw.png",
    fallbackDarkGif: "/ascii/reciprocating-saw-ascii-dark.gif",
    fallbackLightGif: "/ascii/reciprocating-saw-ascii.gif",
    elev: 0.28,
    azim: 1.25,
    zoom: 2.05,
    trisLabel: "198k tris",
    caption: "Interactive 3D CAD mesh · factory capability & routing index",
  },
  {
    id: "chronograph-watch",
    indexLabel: "04",
    shortLabel: "Chronograph",
    mobileTabLabel: "04 Watch",
    stageLabelDesktop: "04 / CHRONOGRAPHWATCH.GLB",
    stageLabelMobile: "04 / WATCH",
    glbUrl: "/models/ChronographWatch.glb",
    fallbackDarkPng: "/ascii/chronograph-watch-dark.png",
    fallbackLightPng: "/ascii/chronograph-watch.png",
    fallbackDarkGif: "/ascii/chronograph-watch-ascii-dark.gif",
    fallbackLightGif: "/ascii/chronograph-watch-ascii.gif",
    elev: 0.55,
    azim: 0.55,
    zoom: 1.32,
    trisLabel: "100k tris",
    caption: "ChronographWatch.glb · 100k tris · interactive 3D ASCII shader",
  },
];

export const MODEL_BY_ID: Record<ModelId, ModelSpec> = {
  "gearbox-assy": MODELS[0],
  "2cylinder-engine": MODELS[1],
  "reciprocating-saw": MODELS[2],
  "chronograph-watch": MODELS[3],
};

export const PLATES: Record<string, PlateSpec> = {
  vernierCaliper: {
    id: "vernier-caliper",
    fig: "FIG. 01",
    src: "/plates/vernier-caliper.png",
    alt: "1-bit Atkinson dithered mechanical vernier caliper",
    caption: "FIG. 01 · Vernier caliper (Wikimedia CC)",
    mobileCaption: "FIG. 01 · Caliper",
  },
  cncShieldStepper: {
    id: "cnc-shield-stepper",
    fig: "FIG. 02",
    src: "/plates/cnc-shield-stepper.png",
    alt: "1-bit Atkinson dithered CNC shield controller and NEMA 17 stepper motor",
    caption: "FIG. 02 · CNC shield & stepper drivers",
    mobileCaption: "FIG. 02 · CNC shield",
  },
  heathkitOscilloscope: {
    id: "heathkit-oscilloscope",
    fig: "FIG. 03",
    src: "/plates/heathkit-oscilloscope.png",
    alt: "1-bit Atkinson dithered Heathkit CRT oscilloscope front panel",
    caption: "FIG. 03 · Heathkit oscilloscope bench",
    mobileCaption: "FIG. 03 · Oscilloscope",
  },
  latheArbor: {
    id: "lathe-arbor",
    fig: "FIG. 04",
    src: "/plates/lathe-arbor.png",
    alt: "1-bit Atkinson dithered lathe chuck and threaded steel arbor",
    caption: "FIG. 04 · Machined lathe arbor chuck",
    mobileCaption: "FIG. 04 · Lathe arbor",
  },
  cncSpindle: {
    id: "cnc-spindle",
    fig: "FIG. 07",
    src: "/plates/cnc-spindle.png",
    alt: "1-bit Atkinson dithered CNC spindle and 3D printer retrofit carriage",
    caption: "FIG. 07 · CNC spindle carriage",
    mobileCaption: "FIG. 07 · CNC spindle carriage retrofit",
  },
  nema17Motor: {
    id: "nema17-motor",
    fig: "FIG. 08",
    src: "/plates/nema17-motor.png",
    alt: "1-bit Atkinson dithered NEMA 17 stepper motor",
    caption: "FIG. 08 · NEMA-17 axis drive",
    mobileCaption: "FIG. 08 · NEMA-17 axis drive",
  },
  pcbMacro: {
    id: "pcb-macro",
    fig: "FIG. 09",
    src: "/plates/pcb-macro.png",
    alt: "1-bit Atkinson dithered printed circuit board macro photograph",
    caption: "FIG. 09 · PCB surface-mount & trace routing reference",
    mobileCaption: "FIG. 09 · PCB trace routing",
  },
  micrometer: {
    id: "micrometer",
    fig: "FIG. 05",
    src: "/plates/micrometer.png",
    alt: "1-bit Atkinson dithered screw-gauge micrometer",
    caption: "FIG. 05 · 0.01mm precision micrometer",
    mobileCaption: "FIG. 05 · Micrometer",
  },
  cadenceLogo: {
    id: "cadence-logo",
    fig: "FIG. 10",
    src: "/plates/cadence-logo.png",
    alt: "Cadence app icon — dark charcoal dial emblem with teal and amber cadence bars",
    caption: "FIG. 10 · Cadence identity mark & voice-first mobile/web OS",
    mobileCaption: "FIG. 10 · Cadence identity mark",
  },
};

export const SHOP_PLATES: PlateSpec[] = [
  PLATES.vernierCaliper,
  PLATES.cncShieldStepper,
  PLATES.heathkitOscilloscope,
  PLATES.latheArbor,
];

export const PROJECTS: ProjectRecord[] = [
  {
    slug: "digital-fabrication-network",
    code: "01.A",
    dates: "Nov 2025 – Present",
    metaLine: "01.A · Nov 2025 – Present · fabnetwork.com.ng · GitHub · 138 commits",
    mobileMetaLine: "01.A · Nov 2025 – Present · fabnetwork.com.ng · 138 commits",
    title: "Digital Fabrication Network",
    summary:
      "Full-stack marketplace and community platform connecting hobbyists with workshops, fab labs, component providers, and research facilities. Built REST API (JWT + Google OAuth) with role-based dashboards (explorers, providers, admins); deployed on Vercel and Render.",
    mobileSummary:
      "Marketplace connecting hobbyists with workshops, fab labs & component providers. Next.js 14, Express, PostgreSQL, Redis.",
    stack:
      "Next.js 14 (App Router) · TypeScript · Tailwind CSS · Zustand · Node.js · Express · PostgreSQL (Drizzle ORM) · Redis",
    externalLinks: [
      { label: "fabnetwork.com.ng", href: "https://fabnetwork.com.ng" },
      { label: "GitHub", href: "https://github.com/npc-chris/digital-fabrication-network" },
    ],
    homeVisual: {
      kind: "model",
      modelId: "2cylinder-engine",
      caption: "Interactive 3D CAD mesh rendered to ASCII · facility marketplace centerpiece",
    },
    fullPageVisual: {
      kind: "model",
      modelId: "gearbox-assy",
      caption: "Live 3D CAD mesh rendered to #141413 carbon ASCII (24fps GIF fallback for low-power devices).",
    },
    specBlocks: [
      {
        heading: "Frontend & state",
        body: "Built with Next.js 14 (App Router), TypeScript, Tailwind CSS, and Zustand for predictable client state across search, filtering, and multi-role dashboards.",
      },
      {
        heading: "Backend API & persistence",
        body: "Node.js + Express REST API backed by PostgreSQL (Drizzle ORM) and Redis caching/sessions, supporting JWT authentication and Google OAuth.",
      },
      {
        heading: "Role-based dashboards",
        body: "Dedicated workflows and access boundaries for three account classes: explorers requesting jobs, fabrication providers managing quotes/capacity, and platform admins.",
      },
      {
        heading: "Deployment",
        body: "Owned end to end across 138 commits with linting, commit conventions, and pre-commit hooks; frontend deployed on Vercel and Express API deployed on Render.",
      },
    ],
    documentaryPlates: [
      {
        ...PLATES.pcbMacro,
        caption: "FIG. 09 · Electronic component assembly — PCB supplier category reference",
      },
      {
        ...PLATES.latheArbor,
        caption: "FIG. 04 · CNC & turning workshop equipment verification",
      },
    ],
    drawerSummary:
      "Full-stack marketplace and community platform connecting hardware hobbyists and builders with local workshops, fab labs, component providers, and research facilities.",
    drawerSections: [
      {
        heading: "Marketplace & API architecture",
        body: "Designed REST endpoints for auth (JWT and Google OAuth), components, orders, bookings, and community posts across Next.js 14, Express, PostgreSQL (Drizzle ORM), and Redis.",
      },
      {
        heading: "Role-based dashboards",
        body: "Shipped dedicated workflows for explorers requesting fabrication jobs, workshop providers managing bookings, and admins moderating listings.",
      },
      {
        heading: "Engineering discipline",
        body: "Maintained end to end across 138 commits with linting, commit conventions, pre-commit hooks, Vercel frontend hosting, and Render backend hosting.",
      },
    ],
  },
  {
    slug: "dfn-discovery",
    code: "01.B",
    dates: "2026 · In development",
    metaLine: "01.B · 2026 · In development · GitHub",
    mobileMetaLine: "01.B · 2026 · In development · GitHub",
    title: "DFN Discovery",
    summary:
      "AI-powered manufacturing job scoring and routing service for Nigerian factories across cost, lead time, capability fit, and risk. Authored high- and low-level designs, schemas, sequence diagrams, JWT auth, and per-organisation data isolation.",
    mobileSummary:
      "Manufacturing job scoring & routing service for Nigerian factories. pnpm monorepo, Next.js, Express, PostgreSQL, Docker.",
    stack: "pnpm monorepo · Next.js · Express · PostgreSQL · Redis · Docker Compose · Vitest",
    externalLinks: [{ label: "GitHub", href: "https://github.com/npc-chris/dfn-discovery" }],
    homeVisual: {
      kind: "model",
      modelId: "reciprocating-saw",
      caption: "Interactive 3D CAD mesh · factory capability & routing index",
    },
    fullPageVisual: {
      kind: "model",
      modelId: "reciprocating-saw",
      caption: "Interactive 3D CAD mesh rendered to #141413 carbon ASCII · ReciprocatingSaw.glb (198k tris).",
    },
    specBlocks: [
      {
        heading: "Job scoring & routing",
        body: "Architecting an AI-powered service that scores whether a manufacturing job can be routed to a Nigerian factory across cost, lead time, capability fit, and risk.",
      },
      {
        heading: "Architecture set before coding",
        body: "Authored complete high- and low-level design documents, database schemas, and end-to-end sequence diagrams before application scaffolding.",
      },
      {
        heading: "Security & multi-tenant isolation",
        body: "Defined JWT authentication boundaries and strict per-organisation data isolation across quoting, RFQ scoring, and factory capability records.",
      },
      {
        heading: "Monorepo infrastructure",
        body: "Scaffolded a pnpm monorepo with a Next.js frontend, Express, PostgreSQL, and Redis backend, orchestrated with Docker Compose and tested via Vitest.",
      },
    ],
    documentaryPlates: [
      {
        ...PLATES.cncShieldStepper,
        caption: "FIG. 02 · Shop-floor motion hardware matched against capability schemas",
      },
      {
        ...PLATES.heathkitOscilloscope,
        caption: "FIG. 03 · Bench diagnostics and QA verification equipment reference",
      },
    ],
    drawerSummary:
      "AI-powered manufacturing job scoring and routing service evaluating Nigerian factories by cost, lead time, capability fit, and risk.",
    drawerSections: [
      {
        heading: "Design-first delivery",
        body: "Wrote high- and low-level designs, relational schemas, sequence diagrams, and a security model covering JWT auth and per-organisation data isolation prior to implementation.",
      },
      {
        heading: "Scoring dimensions",
        body: "Evaluates incoming manufacturing RFQs along four deterministic axes: unit cost, lead time, machine capability fit, and delivery risk.",
      },
      {
        heading: "Workspace & testing",
        body: "Structured as a pnpm monorepo combining Next.js, Express, PostgreSQL, Redis, Docker Compose, and Vitest.",
      },
    ],
  },
  {
    slug: "cnc-to-3d-printer",
    code: "01.C",
    dates: "Jul – Sep 2025",
    metaLine: "01.C · Jul – Sep 2025 · Hardware Retrofit",
    mobileMetaLine: "01.C · Jul – Sep 2025 · Hardware Retrofit",
    title: "CNC-to-3D Printer Conversion",
    summary:
      "Repurposed a CNC machine into a 3D printer by retrofitting control electronics, fabricating mechanical mounts, flashing and configuring motion-control firmware, and validating output against benchmark calibration prints.",
    mobileSummary:
      "Retrofitted control electronics, mechanical mounts, and motion firmware calibrated via benchmark prints.",
    stack: "Motion Firmware · Embedded Control Electronics · Mechanical Mount Fabrication",
    externalLinks: [],
    homeVisual: {
      kind: "plates",
      plates: [PLATES.cncSpindle, PLATES.nema17Motor],
    },
    fullPageVisual: {
      kind: "model",
      modelId: "chronograph-watch",
      caption: "ChronographWatch.glb · 100k tris · interactive motion/timing assembly reference alongside physical retrofit plates below.",
    },
    specBlocks: [
      {
        heading: "Summary",
        body: "Repurposed an existing CNC machine into a 3D printer by retrofitting control electronics, fabricating mechanical mounts, flashing and configuring motion-control firmware, and validating output against benchmark calibration prints.",
      },
      {
        heading: "Mechanical & electronics retrofit",
        body: "Designed and mounted extrusion and hotend brackets onto the existing Z-carriage; wired stepper drivers, endstops, thermistors, and heated bed power into a replacement controller board.",
      },
      {
        heading: "Motion firmware",
        body: "Configured steps/mm, acceleration limits, homing directions, PID heater tuning, and thermal runaway protections in open-source motion firmware.",
      },
      {
        heading: "Validation & documentation",
        body: "Iteratively calibrated first-layer leveling, extrusion multiplier, and dimensional accuracy using benchmark prints, documenting issues, fixes, and final results.",
      },
    ],
    documentaryPlates: [
      {
        ...PLATES.cncSpindle,
        caption: "FIG. 07 · Pre-conversion CNC spindle",
      },
      {
        ...PLATES.nema17Motor,
        caption: "FIG. 08 · Retrofitted NEMA-17 axis drive",
      },
    ],
    drawerSummary:
      "Repurposed an existing CNC machine into a 3D printer by retrofitting control electronics, fabricating mechanical mounts, flashing and configuring motion-control firmware, and validating output against benchmark calibration prints.",
    drawerSections: [
      {
        heading: "Mechanical & electronics retrofit",
        body: "Designed and mounted extrusion and hotend brackets onto the existing Z-carriage; wired stepper drivers, endstops, thermistors, and heated bed power into a replacement controller board.",
      },
      {
        heading: "Motion firmware",
        body: "Configured steps/mm, acceleration limits, homing directions, PID heater tuning, and thermal runaway protections in open-source motion firmware.",
      },
      {
        heading: "Validation",
        body: "Iteratively calibrated first-layer leveling, extrusion multiplier, and dimensional accuracy using standard test cubes and overhang benchmark prints; documented issues, fixes, and final results.",
      },
    ],
  },
  {
    slug: "cadence",
    code: "01.D",
    dates: "Dec 2026 · Shipped",
    metaLine: "01.D · Dec 2026 · Expo / React Native · FastAPI · Gemma 4",
    mobileMetaLine: "01.D · Dec 2026 · Expo · FastAPI · Gemma 4",
    title: "Cadence",
    summary:
      "Voice-first personal timetable, deep-work focus tracker, and schedule-aware AI productivity OS powered on-demand by Gemma 4 (Google AI Studio & Ollama) with deterministic offline fallbacks. Features a Reanimated voice orb, neural speech replies, scheduled local notifications, and document-to-timetable ingestion from PDF, Word, Excel, and CSV.",
    mobileSummary:
      "Voice-first timetable & deep-work OS powered on-demand by Gemma 4. Expo / React Native, FastAPI, SQLite, Gemini TTS.",
    stack:
      "Expo / React Native · Reanimated 4 · FastAPI · SQLite · Gemma 4 (Google AI Studio / Ollama) · Gemini 3.8 Flash TTS",
    externalLinks: [
      {
        label: "Live Web App",
        href: "https://cadence-app-liart.vercel.app",
      },
      { label: "GitHub", href: "https://github.com/npc-chris/cadence" },
    ],
    homeVisual: {
      kind: "plates",
      plates: [PLATES.cadenceLogo, PLATES.micrometer],
    },
    fullPageVisual: {
      kind: "model",
      modelId: "chronograph-watch",
      caption: "ChronographWatch.glb · 100k tris · time-keeping & cadence reference alongside Cadence brand plate.",
    },
    specBlocks: [
      {
        heading: "Voice-first interaction & neural speech",
        body: "Built around a UI-thread Reanimated 4 Voice Orb with live audio metering (expo-audio), two-stage speech-to-text (gemini-3.8-flash) into Gemma 4 structured action cards, and neural speech confirmations via Gemini 3.8 Flash TTS.",
      },
      {
        heading: "Document-to-timetable ingestion",
        body: "Parses uploaded PDF, Word (.docx), Excel (.xlsx/.xls), and CSV schedules into editable weekly blocks with before/after diff previews and 1-click Undo.",
      },
      {
        heading: "Zero idle LLM footprint",
        body: "Stores all timetable blocks, tasks, focus sessions, and check-ins locally in AsyncStorage / SQLite. Gemma is invoked strictly on demand (or with Ollama keep_alive=0) and degrades cleanly to a deterministic offline command router.",
      },
      {
        heading: "Notifications & deep-work tracking",
        body: "Includes recurring block alerts, Focus/Pomodoro completion notifications (expo-notifications), planned-vs-actual category analytics, and .ics calendar export.",
      },
    ],
    documentaryPlates: [
      {
        ...PLATES.cadenceLogo,
        caption: "FIG. 10 · Cadence geometric mark — voice cadence bars & focus dial",
      },
      {
        ...PLATES.micrometer,
        caption: "FIG. 05 · Precision timing & adherence telemetry reference",
      },
    ],
    drawerSummary:
      "Voice-first timetable, deep-work focus tracker, and Gemma 4 productivity OS built for mobile (Expo / React Native) and local-first web (FastAPI + SQLite).",
    drawerSections: [
      {
        heading: "On-demand Gemma 4 engine",
        body: "Supports Google AI Studio (gemma-4-26b-a4b-it / gemma-4-31b-it) and local Ollama with zero background polling and deterministic offline fallbacks.",
      },
      {
        heading: "Multi-format timetable import",
        body: "Extracts weekly schedules from PDF, DOCX, XLSX, and CSV uploads into structured diff previews with undoable bulk apply.",
      },
      {
        heading: "Mobile-native polish",
        body: "UI-thread Reanimated Voice Orb, expo-haptics feedback, Gemini 3.8 Flash neural TTS, and local scheduled reminders via expo-notifications.",
      },
    ],
  },
];

export const PROJECT_BY_SLUG: Record<string, ProjectRecord> = Object.fromEntries(
  PROJECTS.map((project) => [project.slug, project])
);

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: "fidelity-bank",
    company: "Fidelity Bank",
    role: "System Support Engineer Intern",
    dates: "Mar 2026 – Aug 2026",
    summary:
      "Provided system support for banking applications and end users in a high-availability environment; documented recurring incidents and fixes for team reuse.",
    bullets: [
      "Provided system support for banking applications and end users, diagnosing and resolving technical issues in a high-availability environment.",
      "Worked with IT teams across the bank and documented incidents and fixes so solutions could be reused.",
    ],
  },
  {
    id: "tempus-tech",
    company: "Tempus Tech",
    role: "CTO / Lead Product Designer",
    dates: "Sep 2024 – May 2025",
    summary:
      "Led product design and technical direction for an early-stage hardware startup, authoring CAD models, simulations, and technical documentation.",
    bullets: [
      "Led product design and technical direction as CTO of an early-stage hardware startup, making design decisions with little precedent and a lot of ambiguity.",
      "Produced CAD models, simulations, and technical documentation that turned complex design problems into clear, shared decisions.",
      "Worked with a multidisciplinary team, iterating quickly on designs through repeated feedback cycles.",
    ],
  },
  {
    id: "aero-contractors",
    company: "Aero Contractors Company of Nigeria",
    role: "Hardware & Networking Systems Intern",
    dates: "Jul 2025 – Sep 2025",
    summary:
      "Configured routers, switches, and access points; diagnosed hardware and peripheral faults across Windows and Linux workstations.",
    bullets: [
      "Configured and maintained routers, switches, and access points.",
      "Diagnosed and repaired hardware and peripheral issues, and supported Windows and Linux systems.",
      "Assisted engineers with systems testing and troubleshooting.",
    ],
  },
  {
    id: "hebron-startup-lab",
    company: "Hebron Startup Lab",
    role: "Startups Lead (Volunteer)",
    dates: "Sep 2024 – Sep 2025",
    summary:
      "Guided student startups through MVP development, technical validation, market research, and grant applications.",
    bullets: [
      "Guided student startups through MVP development and technical validation, helping founders see how product, market, and technical decisions fit together.",
      "Conducted market research and supported grant applications.",
    ],
  },
];

export const CERTIFICATIONS: string[] = [
  "Microsoft Office Specialist: Expert (Word, Excel) — Jul 2023",
  "APA Group: Engineering for New Energy (Forage) — Jul 2023",
  "Autodesk Fusion and AutoCAD Certifications — Jul 2023",
];

export interface SkillRow {
  category: string;
  items: string;
}

export const SKILLS: SkillRow[] = [
  {
    category: "Languages",
    items: "TypeScript, Java, C/C++, SQL, SystemVerilog (academic)",
  },
  {
    category: "Web & Backend",
    items: "Next.js, React, Node.js, Express, Tailwind CSS, HTML, CSS, REST APIs, JWT, OAuth",
  },
  {
    category: "Databases & Deploy",
    items: "PostgreSQL, MySQL, Drizzle ORM, Redis, Docker, Vercel, Render",
  },
  {
    category: "Systems & Embedded",
    items: "Firmware flashing & configuration, Linux, Windows, Networking, System-level debugging",
  },
  {
    category: "Engineering Tools",
    items: "Altium Designer, Autodesk Fusion 360, Inventor, AutoCAD, Ansys",
  },
  {
    category: "AI & Collaboration",
    items:
      "Google Antigravity (with human review), Git/GitHub, npm/pnpm, Vitest, ClickUp, Slack, technical documentation & test plans",
  },
];

export const CONTACT_LINKS: ContactRow[] = [
  {
    label: "Email",
    value: PROFILE.email,
    href: `mailto:${PROFILE.email}`,
    glyph: "↗",
  },
  {
    label: "Phone / WhatsApp",
    value: PROFILE.phoneDisplay,
    href: PROFILE.phoneHref,
    glyph: "↗",
  },
  {
    label: "GitHub",
    value: PROFILE.githubDisplay,
    href: PROFILE.githubUrl,
    glyph: "↗",
    external: true,
  },
  {
    label: "LinkedIn",
    value: PROFILE.linkedinDisplay,
    href: PROFILE.linkedinUrl,
    glyph: "↗",
    external: true,
  },
  {
    label: "Curriculum Vitae",
    value: "Download Chris_Udonsi_CV.pdf",
    href: PROFILE.cvUrl,
    glyph: "↓",
    download: true,
    highlight: true,
  },
];
