import type { SlideImage } from "@/components/ui/ProjectSlider";
import { designFrames, designSlides } from "./design-slides";
import { cloudinaryImageLoader, isCloudinaryUrl } from "./helpers";
import type { Project, ProjectImage, SiteContent, Story, WorkProject } from "./schema";
import { storyFor } from "./stories";

const SLIDE_WIDTHS = [480, 640, 960, 1280];

// Resolve CDN URLs on the server (loader functions can't cross into the client component).
function toSlides(images: ProjectImage[]): SlideImage[] {
  return images.map(({ id, url, alt, caption, tag }) => {
    if (!isCloudinaryUrl(url)) return { id, src: url, alt, caption, tag };
    const at = (width: number) => cloudinaryImageLoader({ src: url, width, crop: "limit" });
    return {
      id,
      alt,
      caption,
      tag,
      src: at(1280),
      srcSet: SLIDE_WIDTHS.map((w) => `${at(w)} ${w}w`).join(", "),
    };
  });
}

/** One project, whichever list (featured or production work) it came from. */
export type ProjectView = {
  id: string;
  slug: string;
  /** Position on the home page, from 1. */
  number: number;
  title: string;
  kicker: string;
  badge?: string;
  summary: string;
  points: string[];
  stack: string[];
  links: { id: string; label: string; href: string }[];
  slides: SlideImage[];
  frameClassName?: string;
  story: Story;
};

/** Uploaded screenshots win; otherwise fall back to screens bundled with the site. */
function slidesFor(id: string, images: ProjectImage[]) {
  return images.length > 0
    ? { slides: toSlides(images), frameClassName: undefined }
    : { slides: designSlides[id] ?? [], frameClassName: designFrames[id] };
}

type Unplaced = Omit<ProjectView, "slug" | "number">;

function fromProject(p: Project): Unplaced {
  return {
    id: p.id,
    title: p.title,
    kicker: p.kicker,
    badge: p.badge,
    summary: p.summary,
    points: p.points,
    stack: p.stack,
    links: p.links ?? [],
    story: storyFor(p),
    ...slidesFor(p.id, p.images),
  };
}

function fromWork(w: WorkProject): Unplaced {
  return {
    id: w.id,
    title: w.title,
    kicker: w.kicker,
    summary: w.summary,
    points: [],
    stack: w.stack,
    links: w.href ? [{ id: `${w.id}-site`, label: "Visit site", href: w.href }] : [],
    story: storyFor(w),
    ...slidesFor(w.id, w.images),
  };
}

function slugify(text: string) {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Every project in home-page order, with its page address (from the title, or the id on a clash). */
export function projectViews({ projects, workProjects }: Pick<SiteContent, "projects" | "workProjects">): ProjectView[] {
  const taken = new Set<string>();
  return [...projects.map(fromProject), ...workProjects.map(fromWork)].map((p, i) => {
    const fromTitle = slugify(p.title);
    const slug = fromTitle && !taken.has(fromTitle) ? fromTitle : p.id;
    taken.add(slug);
    return { ...p, slug, number: i + 1 };
  });
}

/** By page address, or by id so a link survives a renamed project. */
export function findProject(views: ProjectView[], slug: string) {
  return views.find((p) => p.slug === slug) ?? views.find((p) => p.id === slug);
}

/** What a project's screenshots show: a short label for the card, a sentence for its page. */
export function screenshotNote({ story }: Pick<ProjectView, "story">) {
  if (story.screenshots === "none") return null;
  return story.screenshots === "public"
    ? { label: "Public website", text: "Screenshots from the public website." }
    : {
        label: "Dummy data",
        text: "Screenshots are for illustration only. The names, numbers and records in them are dummy data.",
      };
}

export function projectPath(p: Pick<ProjectView, "slug">) {
  return `/projects/${p.slug}`;
}
