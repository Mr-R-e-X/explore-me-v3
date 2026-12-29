import { ArrowRight, ArrowUpRight, Award } from "lucide-react";
import Link from "next/link";
import { HorizontalScroller } from "@/components/ui/HorizontalScroller";
import { ProjectMarquee } from "@/components/ui/ProjectMarquee";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { projectPath, projectViews, screenshotNote } from "@/lib/content/project-view";
import type { Project, SiteContent, WorkProject } from "@/lib/content/schema";

type Props = {
  sections: SiteContent["sections"];
  projects: Project[];
  workProjects: WorkProject[];
};

export function Projects({ sections, projects, workProjects }: Props) {
  const cards = projectViews({ projects, workProjects });

  return (
    <section id="projects" aria-labelledby="projects-title" className="reveal">
      <HorizontalScroller
        label={sections.projects}
        heading={<SectionHeading id="projects-title" index="03" title={sections.projects} fig="Fig. 03 · Selected work" />}
      >
        {cards.map((c, i) => (
          <article key={c.id} className="bp-frame flex flex-col">
            {c.slides.length > 0 && (
              // Translucent, so the frame's corner ticks underneath still show.
              <div className="border-b border-dashed border-line bg-accent/10 p-5 sm:p-7 lg:py-5">
                <p className="label mb-3 flex justify-between gap-4">
                  <span>
                    Fig. 03{String.fromCharCode(97 + i)} · {c.title}
                  </span>
                  <span className="shrink-0">{screenshotNote(c)?.label}</span>
                </p>
                {/* The title is the link for keyboards and screen readers; this one is for the mouse. */}
                <Link href={projectPath(c)} tabIndex={-1} aria-hidden="true" draggable={false} className="block">
                  <ProjectMarquee title={c.title} images={c.slides} frameClassName={c.frameClassName} />
                </Link>
              </div>
            )}
            <div className="flex flex-1 flex-col p-5 sm:p-7 lg:py-5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="text-xl font-semibold tracking-tight">
                  <Link href={projectPath(c)} prefetch draggable={false} className="transition-colors hover:text-accent-ink">
                    {c.title}
                  </Link>
                </h3>
                {c.badge && (
                  <p className="inline-flex items-center gap-1.5 text-[13px] text-accent-ink">
                    <Award className="size-3.5" aria-hidden="true" />
                    {c.badge}
                  </p>
                )}
              </div>
              <p className="mt-1 text-sm text-muted">{c.kicker}</p>
              {/* The project page tells the rest. Without screenshots, the summary fills the card. */}
              {c.slides.length === 0 && <p className="mt-4 leading-relaxed text-muted">{c.summary}</p>}
              {/* Cards in a row share one height: the links sit on the bottom edge. */}
              <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
                {c.links.map((l) => (
                  <a
                    key={l.id}
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    draggable={false}
                    className="inline-flex min-h-11 items-center gap-1 text-sm text-muted transition-colors hover:text-ink sm:min-h-9"
                  >
                    {l.label}
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                ))}
                <Link
                  href={projectPath(c)}
                  draggable={false}
                  className="ml-auto inline-flex min-h-11 items-center gap-1.5 rounded-full bg-accent px-4 text-sm font-medium text-on-accent transition-opacity hover:opacity-90 sm:min-h-9"
                >
                  {c.story.sections.length > 0 ? "Read the story" : "View project"}
                  <span className="sr-only">: {c.title}</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </HorizontalScroller>
    </section>
  );
}
