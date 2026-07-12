// Select Works, shown in the Lizard Lounge. Add a work: add an entry here and
// (optionally) a poster case in components/WorkPoster.tsx. `reveal` picks the
// in-world choreography variant; the timeline handles the rest.

export type Work = {
  slug: string;
  title: string;
  role: string;
  outcome: string;
  tags: string[];
  /** in-world entrance: framed art on the backwall, a drink down the bar, or a booth table card */
  reveal: "frame" | "cocktail" | "booth";
  /** live URL. Omit to point the CTA at the contact beat instead. */
  href?: string;
  accent: string;
};

export const WORKS: Work[] = [
  {
    slug: "velvet-hour",
    title: "The Velvet Hour",
    role: "Design + build",
    outcome: "An editorial cocktail lounge site that pours itself.",
    tags: ["Web", "Brand", "Motion"],
    reveal: "cocktail",
    href: "https://lcc-velvet-hour.vercel.app",
    accent: "#c98a4b",
  },
  {
    slug: "last-call-tiki",
    title: "Last Call Tiki",
    role: "Art direction + build",
    outcome: "Seven painted scenes, one continuous walk-in journey, zero sections.",
    tags: ["Web", "AI art", "Scrollytelling"],
    reveal: "frame",
    href: "https://lcc-last-call-tiki.vercel.app",
    accent: "#4dffa0",
  },
  {
    slug: "drunkmates",
    title: "DrunkMates",
    role: "Product + mobile",
    outcome: "A social app for the last round, shipped to both stores.",
    tags: ["Mobile", "Product"],
    reveal: "booth",
    accent: "#ff5c8a",
  },
  {
    slug: "strata",
    title: "Strata",
    role: "WebGL experiment",
    outcome: "A procedural crystal world you scroll straight through.",
    tags: ["Three.js", "Lab"],
    reveal: "frame",
    href: "https://lcc-strata.vercel.app",
    accent: "#5cc8ff",
  },
];
