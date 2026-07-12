// The four instruments in the case. Add a service: drop a transparent WEBP in
// public/scenes/objects/, add an entry here, add a slot position in
// components/scenes/SuitcaseScene.tsx (OBJECT_SLOTS).

export type Service = {
  slug: "custom-websites" | "ai-tools" | "illustration" | "seo-geo";
  label: string;
  /** hand-lettered luggage-tag word */
  tag: string;
  tagline: string;
  points: string[];
  /** transparent WEBP in public/scenes/objects/ */
  object: string;
  /** accent used for glow + panel details */
  accent: string;
};

export const SERVICES: Service[] = [
  {
    slug: "custom-websites",
    label: "Custom Websites",
    tag: "the blueprint",
    tagline: "A site with a pulse, drawn from zero.",
    points: [
      "Designed and built by hand, never from a template",
      "Fast, mobile first, menus and bookings wired in",
      "You own every pixel of it",
    ],
    object: "/scenes/objects/custom-websites.webp",
    accent: "#5cc8ff",
  },
  {
    slug: "ai-tools",
    label: "AI Tools",
    tag: "the serum",
    tagline: "Strange new instruments for the back office.",
    points: [
      "Custom agents that answer, book, and follow up",
      "Menus, socials, and reviews on autopilot",
      "Built around how your bar actually runs",
    ],
    object: "/scenes/objects/ai-tools.webp",
    accent: "#4dffa0",
  },
  {
    slug: "illustration",
    label: "Illustration",
    tag: "the stash",
    tagline: "Art with teeth for brands with bite.",
    points: [
      "Logos, labels, posters, whole visual worlds",
      "Drawn by a person who has been to your bar",
      "Merch and menu ready, print and pixel",
    ],
    object: "/scenes/objects/illustration.webp",
    accent: "#ff5c8a",
  },
  {
    slug: "seo-geo",
    label: "SEO / GEO",
    tag: "the map",
    tagline: "Get found by humans and machines.",
    points: [
      "Local search that puts you on the map",
      "GEO, so the chatbots recommend you too",
      "Reviews and listings, handled monthly",
    ],
    object: "/scenes/objects/seo-geo.webp",
    accent: "#ffb84d",
  },
];
