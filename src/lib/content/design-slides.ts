import type { SlideImage } from "@/components/ui/ProjectSlider";

/**
 * Screenshots bundled with the site for projects whose images come from design or case-study
 * files rather than admin uploads. Admin uploads, when present, replace these.
 */

type Screen = [caption: string, tag: string];
type Theme = "light" | "dark";

type BundleOptions = {
  /** Theme the plain `NN.webp` captures were taken in. */
  theme?: Theme;
  /**
   * The other theme was also captured, saved as `NN-light.webp` / `NN-dark.webp`: `true` for
   * every screen, or the 1-based numbers of the screens that have it.
   */
  both?: boolean | number[];
};

const variant = (base: string) => ({
  src: `${base}.webp`,
  srcSet: `${base}-720.webp 720w, ${base}.webp 1440w`,
});

/**
 * Builds a project's slides from `/projects/<project>/NN.webp` (+ `-720`). With `both`, each
 * screen also has a capture in the other theme and the card shows whichever matches the site.
 */
function bundle(project: string, name: string, screens: Screen[], { theme = "light", both = false }: BundleOptions = {}): SlideImage[] {
  return screens.map(([caption, tag], i) => {
    const n = String(i + 1).padStart(2, "0");
    const base = `/projects/${project}/${n}`;
    const main = variant(base);
    const hasOther = both === true || (Array.isArray(both) && both.includes(i + 1));
    const other = hasOther ? variant(`${base}-${theme === "light" ? "dark" : "light"}`) : null;
    const light = theme === "light" || !other ? main : other;
    const dark = theme === "dark" ? main : other;
    return {
      id: `${project}-${n}`,
      ...light,
      ...(other && dark ? { darkSrc: dark.src, darkSrcSet: dark.srcSet } : {}),
      alt: `${name}: ${caption} screen`,
      caption,
      tag,
    };
  });
}

export const designSlides: Record<string, SlideImage[]> = {
  // The client project, workspace, account and findings are replaced with dummy data (a
  // fictional "shopfront" store in an "acme" workspace) before capture.
  codelift: bundle("codelift", "Code Lift", [
    ["Security posture across projects", "workspace"],
    ["Security overview", "security"],
    ["Codebase map", "codebase"],
    ["Data flows as sequences", "codebase"],
    ["Analysis pipeline", "analysis"],
    ["All analyses", "analysis"],
  ], { theme: "dark", both: true }),
  // Captured from a separate local copy filled with an invented candidate, companies and emails.
  rolescout: bundle("rolescout", "RoleScout", [
    ["Today’s best matches", "dashboard"],
    ["Ranked jobs", "jobs"],
    ["The daily workflow", "schedule"],
    ["Tailored CV", "drafts"],
    ["Application email", "drafts"],
    ["Assistant", "assistant"],
    ["Application tracker", "tracker"],
    ["Companies", "companies"],
  ], { theme: "light", both: true }),
  tealfeed: bundle("tealfeed", "Tealfeed home page", [
    ["Growth for appointment-led businesses", "hero"],
    ["Personalised booking page", "booking"],
    ["End-to-end booking automation", "booking"],
    ["Data-powered growth", "analytics"],
    ["Everything your business needs", "features"],
    ["HIPAA, ISO and GDPR compliance", "security"],
  ]),
  // Edviron's card was added in the admin, so it is keyed by its generated id.
  "work-dw9853": bundle("edviron", "Edviron home page", [
    ["The Financial OS for Education", "hero"],
    ["One platform, every workflow", "platform"],
    ["How money moves", "lifecycle"],
    ["Financial command center", "dashboard"],
    ["AI financial intelligence", "ai"],
    ["Reconciliation + payouts", "finance"],
  ]),
  "futuristic-pc": bundle("futuristic-pc", "Futuristic PC store", [
    ["Storefront home", "storefront"],
    ["Prebuilt PC catalog", "catalog"],
    ["Product page", "product"],
    ["Custom PC builder", "builder"],
    ["Compatible parts picker", "builder"],
    ["Best sellers · builder promo", "storefront"],
  ], { theme: "dark", both: true }),
  chatforge: bundle("chatforge", "ChatForge", [
    ["Train an agent on your pages", "landing"],
    ["Playground · behavior", "build"],
    ["Playground · appearance", "build"],
    ["Actions · lead capture", "build"],
    ["Website sources", "train"],
    ["Usage analytics", "results"],
  ], { theme: "light", both: true }),
  ucc: bundle("ucc", "UCC Uttarakhand portal", [
    ["Sign In by Role", "public"],
    ["Notifications", "citizen"],
    ["Applications Monitoring", "admin"],
    ["Citizen Home", "citizen"],
    ["State Dashboard", "admin"],
    ["Appeals", "appellate"],
    ["Marriage Form", "citizen"],
    ["Issue Notice", "officer"],
  ]),
  mosje: bundle("mosje", "MoSJE scheme analytics", [
    ["Overall dashboard", "national"],
    ["PM AJAY", "social welfare"],
    ["IPSrC", "social welfare"],
    ["NHAPOA", "social welfare"],
    ["SMILE-B", "social welfare"],
    ["NISD · NCDAP", "social welfare"],
    ["National Overseas Scholarship", "education"],
    ["NAMASTE", "education"],
    ["PM YASASVI", "education"],
    ["E-Anudaan", "economic"],
  ]),
};

/** Frame sizes for bundled sets whose screens aren't 16:10 (the marquee default). */
export const designFrames: Record<string, string> = {
  // UCC portal captures are ~1.96:1.
  ucc: "aspect-[1733/882] w-[82vw] sm:w-[460px] lg:w-[calc(26vh*1.965)]",
};
