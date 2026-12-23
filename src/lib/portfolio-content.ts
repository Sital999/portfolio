/**
 * A piece of a screenshot that lifts off the page while its project is shown.
 * x, y, w, h: position and size as fractions of the screenshot.
 * dx, dy: travel as fractions of the window width. scale: size at full lift.
 */
export type Lift = readonly [x: number, y: number, w: number, h: number, dx: number, dy: number, scale: number];

export type Project = {
  id: string;
  /** Class in page.module.css holding the sheet colour, screenshot URL and aspect ratio. */
  theme: "bc" | "aat" | "sc" | "ff";
  /** Dark sheets switch the menu and thumbnails to pale outlines. */
  dark?: boolean;
  tag: string;
  title: string;
  description: string;
  links: { label: string; href: string }[];
  details: { term: string; text: string }[];
  imageAlt: string;
  /**
   * Lossless original of the screenshot, which the scroll story has resized to exact
   * device-pixel widths. Its width / height must match --ar for the theme in page.module.css.
   */
  source: { src: string; width: number; height: number };
  lifts: Lift[];
  /** Page colour left behind a lifted piece, or null to leave the original pixels. */
  patch: string | null;
  /** Crop centre (fractions) on narrow screens. */
  focus: readonly [x: number, y: number];
  /** Area that is covered as the project arrives and then wiped away, in percent of the screenshot. */
  reveal?: { left: number; top: number; width: number; height: number };
};

export const projects: Project[] = [
  {
    id: "bettercollected",
    theme: "bc",
    tag: "Web security, privacy first",
    title: "BetterCollected",
    description: "A privacy-focused form engine designed to meet strict GDPR and CCPA requirements.",
    links: [
      { label: "Live site", href: "https://bettercollected.com/" },
      { label: "GitHub", href: "https://github.com/bettercollected/bettercollected" },
    ],
    details: [
      {
        term: "Challenge",
        text: "Organizations needed secure online forms while staying compliant with strict privacy regulations.",
      },
      {
        term: "Solution",
        text: "Built privacy-first form workflows with consent-aware data handling, custom branding, and migration tools from existing form providers.",
      },
      {
        term: "Impact",
        text: "Enabled trust-focused data collection with stronger compliance posture and smoother onboarding for teams moving from legacy form tools.",
      },
    ],
    imageAlt: "BetterCollected form templates page",
    source: { src: "/images/projects/bettercollected.png", width: 1862, height: 901 },
    lifts: [
      [0.1242, 0.649, 0.238, 0.304, -0.055, 0.055, 1.2],
      [0.3858, 0.649, 0.238, 0.304, 0, 0.1, 1.2],
      [0.647, 0.649, 0.238, 0.304, 0.055, 0.055, 1.2],
    ],
    patch: "#fff",
    focus: [0.5, 0.62],
  },
  {
    id: "autonomous-agents",
    theme: "aat",
    tag: "Agent systems, governance",
    title: "Autonomous Agent Testing",
    description:
      "Framework for verifying agent-based governance on Cardano with simulated CIP-1694 voting scenarios.",
    links: [
      { label: "Live site", href: "https://agents.cardanoapi.io/" },
      { label: "GitHub", href: "https://github.com/cardanoapi/autonomous-agents" },
    ],
    details: [
      {
        term: "Challenge",
        text: "Testing decentralized governance behavior required visibility into autonomous agent actions and voting lifecycle events.",
      },
      {
        term: "Solution",
        text: "Implemented a dashboard-oriented testing platform for CIP-1694 scenarios with agent status tracking, governance logs, and transaction analytics.",
      },
      {
        term: "Impact",
        text: "Improved confidence in governance-related workflows through repeatable scenario testing and clearer operational observability.",
      },
    ],
    imageAlt: "Autonomous Agent Testing dashboard with a transactions chart",
    source: { src: "/images/projects/aat.png", width: 1899, height: 889 },
    lifts: [
      [0.1758, 0.137, 0.193, 0.162, -0.05, -0.12, 1.3],
      [0.3817, 0.137, 0.193, 0.162, 0.02, -0.12, 1.3],
    ],
    patch: "#f3f2f5",
    focus: [0.4, 0.45],
    reveal: { left: 22.6, top: 45, width: 74.4, height: 47 },
  },
  {
    id: "split-contract",
    theme: "sc",
    tag: "Plutus, smart contracts",
    title: "Split Contract",
    description:
      "Multi-stakeholder agreement protocol allowing transparent distribution across Oracle-validated addresses.",
    links: [{ label: "Live site", href: "https://paymentsplitter.cardanoapi.io/" }],
    details: [
      {
        term: "Challenge",
        text: "Multi-party payout agreements needed transparent, deterministic distribution without manual settlement overhead.",
      },
      {
        term: "Solution",
        text: "Built split-contract logic to automate proportional allocation across stakeholders with clear rule definitions.",
      },
      {
        term: "Impact",
        text: "Reduced ambiguity in payout execution and improved reliability of recurring distribution workflows.",
      },
    ],
    imageAlt: "Split Contract landing page",
    source: { src: "/images/projects/split_contract.png", width: 1903, height: 875 },
    lifts: [[0.595, 0.18, 0.245, 0.465, 0.045, 0.05, 1.3]],
    patch: "#eaeaf4",
    focus: [0.74, 0.42],
  },
  {
    id: "freedom-fighter",
    theme: "ff",
    dark: true,
    tag: "Solana, web3 game",
    title: "Freedom Fighter",
    description:
      "A blockchain-powered card battle game where players assemble fighters, use strategic abilities, and compete in tactical matches.",
    links: [{ label: "Live site", href: "https://freedom-fighter.sireto.dev/" }],
    details: [
      {
        term: "Challenge",
        text: "Create an engaging game experience that combines strategic battles with real player ownership in a web3 context.",
      },
      {
        term: "Solution",
        text: "Built Freedom Fighter as a decentralized card-battle concept where squads, abilities, and progression are designed around blockchain-backed game assets.",
      },
      {
        term: "Impact",
        text: "Demonstrated practical Solana-aligned web3 game development capability and strengthened product thinking across gameplay and blockchain utility.",
      },
    ],
    imageAlt: "Freedom Fighter game landing page",
    source: { src: "/images/projects/freedom-fighter.png", width: 1868, height: 898 },
    lifts: [[0.5058, 0.221, 0.321, 0.668, 0.045, 0, 1.2]],
    patch: null,
    focus: [0.68, 0.55],
  },
];

export const skills = [
  { title: "Languages", values: ["Python", "JavaScript", "TypeScript", "C++"] },
  { title: "Frameworks and tools", values: ["Next.js", "FastAPI", "Spring Boot", "Docker"] },
  { title: "Databases", values: ["MongoDB", "PostgreSQL", "Neo4j"] },
  { title: "Blockchain", values: ["Cardano", "Solana"] },
];

/** Plain text, or a link that scrolls to one of the projects above. */
export type HighlightPart = string | { project: string; label: string };

export const experience: {
  title: string;
  where: string;
  description: string;
  highlights: HighlightPart[][];
}[] = [
  {
    title: "Software Developer",
    where: "Present, product and web3 projects",
    description:
      "Currently building and shipping production-focused applications across web and decentralized domains.",
    highlights: [
      ["Worked on ", { project: "bettercollected", label: "BetterCollected" }, " as a privacy-focused product"],
      [
        "Contributed to the ",
        { project: "autonomous-agents", label: "Autonomous Agent" },
        " project for governance-related workflows",
      ],
      ["Continuing to improve architecture, testing, and delivery quality"],
    ],
  },
  {
    title: "Software Engineering Intern",
    where: "Sireto Technology",
    description: "Gained hands-on product and blockchain experience in a team environment.",
    highlights: [
      ["Worked on the ", { project: "split-contract", label: "Split Contract" }, " project during internship"],
      ["Learned production collaboration and feature delivery workflows"],
      ["Improved practical understanding of smart-contract use cases"],
    ],
  },
  {
    title: "Major Project",
    where: "Final year, education app",
    description: "Built an education app to cover core product workflows and strengthen full-stack fundamentals.",
    highlights: [
      ["Implemented routing and role-based navigation flows"],
      ["Built syllabus management modules for academic content"],
      ["Added result publishing workflows for student outcomes"],
    ],
  },
];

export const email = "sitalnagarkoti123@gmail.com";

export const profiles = [
  { label: "LinkedIn", value: "Sital Nagarkoti", href: "https://www.linkedin.com/in/sital-nagarkoti-b62409241/" },
  { label: "GitHub", value: "Sital999", href: "https://github.com/Sital999" },
  { label: "Twitter", value: "@NagarkotiShital", href: "https://twitter.com/NagarkotiShital" },
  { label: "Discord", value: "Open profile", href: "https://discordapp.com/users/514428982935158784" },
];
