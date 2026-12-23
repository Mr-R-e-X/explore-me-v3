import { Award, ArrowUpRight } from "lucide-react";
import { cloudinaryImageLoader, isCloudinaryUrl } from "@/lib/content/helpers";
import type { Project, ProjectImage, SiteContent, WorkProject } from "@/lib/content/schema";
import { HorizontalScroller } from "@/components/ui/HorizontalScroller";
import { ProjectMarquee } from "@/components/ui/ProjectMarquee";
import type { SlideImage } from "@/components/ui/ProjectSlider";
import { designFrames, designSlides } from "@/lib/content/design-slides";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Tags } from "@/components/ui/Tags";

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

/** One card's worth of data, whichever list (featured or production work) it came from. */
type Card = {
  id: string;
  title: string;
  kicker: string;
  badge?: string;
  summary: string;
  points: string[];
  stack: string[];
  links: { id: string; label: string; href: string }[];
  slides: SlideImage[];
  frameClassName?: string;
};

/** Uploaded screenshots win; otherwise fall back to screens bundled with the site. */
function slidesFor(id: string, images: ProjectImage[]) {
  return images.length > 0
    ? { slides: toSlides(images), frameClassName: undefined }
    : { slides: designSlides[id] ?? [], frameClassName: designFrames[id] };
}

function fromProject(p: Project): Card {
  return {
    id: p.id,
    title: p.title,
    kicker: p.kicker,
    badge: p.badge,
    summary: p.summary,
    points: p.points,
    stack: p.stack,
    links: p.links ?? [],
    ...slidesFor(p.id, p.images),
  };
}

function fromWork(w: WorkProject): Card {
  return {
    id: w.id,
    title: w.title,
    kicker: w.kicker,
    summary: w.summary,
    points: [],
    stack: w.stack,
    links: w.href ? [{ id: `${w.id}-site`, label: "Visit site", href: w.href }] : [],
    ...slidesFor(w.id, w.images),
  };
}

type Props = {
  sections: SiteContent["sections"];
  projects: Project[];
  workProjects: WorkProject[];
};

export function Projects({ sections, projects, workProjects }: Props) {
  const cards = [...projects.map(fromProject), ...workProjects.map(fromWork)];

  return (
    <section id="projects" aria-labelledby="projects-title" className="reveal">
      <HorizontalScroller
        label={sections.projects}
        heading={<SectionHeading id="projects-title" index="03" title={sections.projects} fig="Fig. 03 · Selected work" />}
      >
        {cards.map((c, i) => (
          <article key={c.id} className="bp-frame flex flex-col">
            {c.slides.length > 0 && (
              <div className="border-b border-dashed border-line p-5 sm:p-7 lg:py-5">
                <p className="label mb-3">
                  Fig. 03{String.fromCharCode(97 + i)} — {c.title}
                </p>
                <ProjectMarquee title={c.title} images={c.slides} frameClassName={c.frameClassName} />
              </div>
            )}
            <div className="flex flex-1 flex-col p-5 sm:p-7 lg:py-5">
              <p className="label">
                Project {String(i + 1).padStart(2, "0")} · {c.kicker}
              </p>
              <h3 className="mt-2 text-2xl font-semibold tracking-tight">{c.title}</h3>
              {c.badge && (
                <p className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-accent/40 px-3 py-1 font-mono text-xs text-accent-ink">
                  <Award className="size-3.5" aria-hidden="true" />
                  {c.badge}
                </p>
              )}
              <p className="mt-4 leading-relaxed text-muted">{c.summary}</p>
              {c.points.length > 0 && (
                /* Pinned desktop row: a card with screenshots is too tall to fit one screen with
                   the bullets too, so the slide captions carry the features there. */
                <ul className={`mt-4 space-y-2 text-sm ${c.slides.length > 0 ? "group-data-[pinned]/hs:hidden" : ""}`}>
                  {c.points.map((pt) => (
                    <li key={pt} className="relative pl-6 leading-relaxed text-muted">
                      <span aria-hidden="true" className="absolute left-0 text-accent">▹</span>
                      {pt}
                    </li>
                  ))}
                </ul>
              )}
              {/* Cards in a row share one height: the stack and links sit on the bottom edge. */}
              <div className="mt-auto pt-5">
                <Tags items={c.stack} label={`${c.title} tech stack`} />
              </div>
              {c.links.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-4">
                  {c.links.map((l) => (
                    <a
                      key={l.id}
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1 font-mono text-sm text-accent-ink underline-offset-4 hover:underline"
                    >
                      {l.label}
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </article>
        ))}
      </HorizontalScroller>
    </section>
  );
}
