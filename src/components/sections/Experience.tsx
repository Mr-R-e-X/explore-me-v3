import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { withOverview } from "@/lib/content/jobs";
import { projectPath, type ProjectView } from "@/lib/content/project-view";
import type { Job } from "@/lib/content/schema";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ToolMark } from "@/components/ui/ToolIcon";
import { ExperienceTabs } from "./ExperienceTabs";

type Props = { title: string; jobs: Job[]; projects: ProjectView[] };

export function Experience({ title, jobs, projects }: Props) {
  const entries = jobs.map(withOverview).map((job) => ({
    ...job,
    work: job.projectIds.flatMap((id) => projects.find((p) => p.id === id) ?? []),
  }));
  const panels = entries.map((job) => (
    <article key={job.id}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 className="text-lg font-semibold tracking-tight sm:text-xl">
          {job.role}{" "}
          <span className="whitespace-nowrap text-accent-ink">
            @{" "}
            {job.url ? (
              <a
                href={job.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 underline decoration-accent/40 underline-offset-4 hover:decoration-accent"
              >
                {job.company}
                <ArrowUpRight className="size-4" aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            ) : (
              job.company
            )}
          </span>
        </h3>
        <p className="shrink-0 font-mono text-xs uppercase tracking-[0.12em] text-muted">
          {job.period}
        </p>
      </div>
      {job.note && <p className="mt-1 text-sm text-muted">{job.note}</p>}
      {job.summary ? (
        <p className="mt-5 border-t border-dashed border-line pt-5 leading-relaxed text-muted">{job.summary}</p>
      ) : (
        <Points items={job.points} />
      )}
      {/* Project pages list their own tools; without any, the job lists them. */}
      {job.work.length > 0 ? (
        <Work items={job.work} company={job.company} />
      ) : (
        job.stack.length > 0 && <Stack items={job.stack} company={job.company} />
      )}
    </article>
  ));

  return (
    <section
      id="experience"
      aria-labelledby="experience-title"
      className="reveal"
    >
      <SectionHeading
        id="experience-title"
        index="02"
        title={title}
        fig="Fig. 02 · Timeline"
      />
      <ExperienceTabs
        tabs={jobs.map((j) => ({
          id: j.id,
          label: j.company,
          years: shortPeriod(j.period),
        }))}
        panels={panels}
      />
    </section>
  );
}

function Points({ items }: { items: string[] }) {
  return (
    <ul className="mt-5 space-y-3 border-t border-dashed border-line pt-5">
      {items.map((p) => (
        <li key={p} className="relative pl-6 leading-relaxed text-muted">
          <span aria-hidden="true" className="absolute left-0 top-0 text-accent">
            ▹
          </span>
          {p}
        </li>
      ))}
    </ul>
  );
}

function Stack({ items, company }: { items: string[]; company: string }) {
  return (
    <ul
      aria-label={`Technologies used at ${company}`}
      className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-line pt-5 font-mono text-sm sm:grid-cols-3"
    >
      {items.map((t) => (
        <li key={t} className="flex items-center gap-2.5">
          <ToolMark name={t} />
          {t}
        </li>
      ))}
    </ul>
  );
}

/** What was built in a job, each linked to its own page. */
function Work({ items, company }: { items: ProjectView[]; company: string }) {
  return (
    <ul aria-label={`Projects at ${company}`} className="-mb-2.5 mt-5 divide-y divide-line border-t border-line">
      {items.map((p) => (
        <li key={p.id}>
          <Link
            href={projectPath(p)}
            className="group flex min-h-12 items-center gap-4 py-2.5 focus-visible:outline-offset-2"
          >
            <span className="min-w-0 flex-1 sm:flex sm:items-baseline sm:gap-4">
              <span className="block font-medium transition-colors group-hover:text-accent-ink sm:w-40 sm:shrink-0">
                {p.title}
              </span>
              {/* The panel already names the company. */}
              <span className="block text-sm text-muted">{p.kicker.replace(` · ${company}`, "")}</span>
            </span>
            <ArrowRight
              className="size-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-accent-ink"
              aria-hidden="true"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** "May 2025 to Present" → "2025–Now"; "Jan 2025 to Apr 2025" → "2025". */
function shortPeriod(period: string) {
  const years = period.match(/\d{4}/g) ?? [];
  if (years.length === 0) return period;
  const first = years[0];
  if (/present|now|current/i.test(period)) return `${first}–Now`;
  const last = years[years.length - 1];
  return first === last ? first : `${first}–${last}`;
}
