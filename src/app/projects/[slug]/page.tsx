import { ArrowLeft, ArrowRight, ArrowUpRight, Award } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GridFlow } from "@/components/GridFlow";
import { Footer } from "@/components/layout/Footer";
import { PreviewBar } from "@/components/layout/PreviewBar";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { PostSection, StoryBody } from "@/components/project/PostSections";
import { PostToc } from "@/components/project/PostToc";
import { ProjectMarquee } from "@/components/ui/ProjectMarquee";
import { getContent } from "@/lib/content/get-content";
import { absoluteUrl, siteUrl } from "@/lib/content/helpers";
import { findProject, projectPath, projectViews, screenshotNote, type ProjectView } from "@/lib/content/project-view";
import type { StorySection } from "@/lib/content/schema";
import { readMinutes } from "@/lib/content/stories";

export const ensureStatic = "navigation";

export async function generateStaticParams() {
  const { content } = await getContent();
  const params = projectViews(content).map(({ slug }) => ({ slug }));
  // The build needs at least one; with no projects this one renders the 404 page.
  return params.length > 0 ? params : [{ slug: "none" }];
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const [{ slug }, { content }] = await Promise.all([params, getContent()]);
  const project = findProject(projectViews(content), slug);
  if (!project) return { title: "Project not found", robots: { index: false } };

  const description = project.summary;
  const url = projectPath(project);
  // Nested fields replace the root layout's rather than merging, so each is given in full.
  return {
    title: project.title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      siteName: content.profile.name,
      title: project.story.headline || project.title,
      description,
      locale: "en_IN",
      authors: [siteUrl],
      images: ["/opengraph-image"],
    },
    twitter: {
      card: "summary_large_image",
      title: project.story.headline || project.title,
      description,
      images: ["/opengraph-image"],
    },
  };
}

/** The story's sections; a project without any gets a short page from its points and tech list. */
function sectionsFor({ story, points, stack }: ProjectView): StorySection[] {
  const sections: StorySection[] =
    story.sections.length > 0
      ? story.sections
      : [
          { id: "build", kind: "text", label: "What I built", title: "What I built", body: points.join("\n\n") },
          { id: "stack", kind: "stack", label: "Under the hood", title: "Under the hood", lead: "", groups: [] },
        ];
  return sections.filter((s) =>
    s.kind === "text" ? s.body : s.kind === "stack" ? s.groups.length > 0 || stack.length > 0 : true,
  );
}

export default function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  // The fallback is the shell every project link shares, so a click responds at once.
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <Post params={params} />
    </Suspense>
  );
}

async function Post({ params }: Pick<PageProps<"/projects/[slug]">, "params">) {
  const [{ slug }, { content: c, isDraft }] = await Promise.all([params, getContent()]);
  const projects = projectViews(c);
  const project = findProject(projects, slug);
  if (!project) notFound();

  const { story } = project;
  const next = projects[(projects.indexOf(project) + 1) % projects.length];

  const sections = sectionsFor(project);
  const note = screenshotNote(project);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: project.story.headline || project.title,
    description: project.summary,
    url: absoluteUrl(projectPath(project)),
    author: { "@type": "Person", "@id": `${siteUrl}/#person`, name: c.profile.name, url: siteUrl },
    inLanguage: "en",
  };

  return (
    <>
      {c.theme.gridFlowEnabled && <GridFlow color={c.theme.gridFlowColor} />}
      <div className="relative z-10">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
        {isDraft && <PreviewBar />}
        <main id="content" tabIndex={-1} className="mx-auto max-w-6xl px-4 pb-24 outline-none sm:px-6 lg:px-10">
          <div className="flex items-center justify-between pt-6 lg:pt-10">
            <Link
              href="/#projects"
              className="group/back inline-flex min-h-11 items-center gap-4 font-mono text-xs uppercase tracking-[0.14em] text-muted transition-colors hover:text-ink"
            >
              <ArrowLeft className="size-4 transition-transform group-hover/back:-translate-x-1" aria-hidden="true" />
              All projects
            </Link>
            <ThemeToggle />
          </div>
          <div className="pt-10 sm:pt-14">
            <p className="text-sm text-muted">
              {[project.title, project.kicker, story.year, story.sections.length > 0 && `${readMinutes(story)} min read`].filter(Boolean).join(" · ")}
            </p>
            <h1 className="mt-5 max-w-4xl text-balance text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
              {project.story.headline || project.title}
            </h1>
            <p className="mt-6 max-w-[42rem] whitespace-pre-line text-lg leading-relaxed text-muted">{project.summary}</p>
            {(project.links.length > 0 || project.badge) && (
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                {project.links.map((l, i) => (
                  <a
                    key={l.id}
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-5 text-sm font-medium ${
                      i === 0
                        ? "bg-accent text-on-accent transition-opacity hover:opacity-90"
                        : "border border-line-strong transition-colors hover:border-accent hover:text-accent-ink"
                    }`}
                  >
                    {l.label}
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                ))}
                {project.badge && (
                  <p className="inline-flex items-center gap-2 text-sm text-accent-ink">
                    <Award className="size-4" aria-hidden="true" />
                    {project.badge}
                  </p>
                )}
              </div>
            )}
            {story.facts.length > 0 && (
              <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-line pt-6 md:grid-cols-4">
                {story.facts.map((f) => (
                  <div key={f.id}>
                    <dt className="text-sm text-muted">{f.label}</dt>
                    <dd className="mt-1 font-medium leading-snug">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          {project.slides.length > 0 && (
            <div className="mt-12">
              <ProjectMarquee title={project.title} images={project.slides} frameClassName={project.frameClassName} />
              {note && <p className="mt-4 text-sm text-muted">{note.text}</p>}
            </div>
          )}

          <div className="mt-16 gap-16 lg:mt-24 lg:grid lg:grid-cols-[11rem_minmax(0,1fr)]">
            {sections.length > 1 ? (
              <PostToc items={sections.map(({ id, label }) => ({ id, label }))} />
            ) : (
              <span aria-hidden="true" className="hidden lg:block" />
            )}
            <article className="mt-14 min-w-0 space-y-24 lg:mt-0">
              {sections.map((s) => (
                <PostSection key={s.id} id={s.id} title={s.title}>
                  <StoryBody section={s} project={project} />
                </PostSection>
              ))}
            </article>
          </div>

          <nav aria-label="More" className="bp-frame mt-28 grid sm:grid-cols-2">
            {next !== project && (
              <Link
                href={projectPath(next)}
                className="group/next border-b border-line p-6 transition-colors hover:text-accent-ink sm:border-r sm:border-b-0 sm:p-8"
              >
                <span className="text-sm text-muted">Next project</span>
                <span className="mt-2 flex items-center gap-2 text-2xl font-semibold tracking-tight">
                  {next.title}
                  <ArrowRight className="size-5 transition-transform group-hover/next:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            )}
            <Link href="/#contact" className="group/next p-6 transition-colors hover:text-accent-ink sm:p-8">
              <span className="text-sm text-muted">{c.contact.kicker}</span>
              <span className="mt-2 flex items-center gap-2 text-2xl font-semibold tracking-tight">
                {c.contact.title}
                <ArrowRight className="size-5 transition-transform group-hover/next:translate-x-1" aria-hidden="true" />
              </span>
            </Link>
          </nav>
          <div className="mt-16">
            <Footer text={c.footer.text} />
          </div>
        </main>
      </div>
    </>
  );
}
