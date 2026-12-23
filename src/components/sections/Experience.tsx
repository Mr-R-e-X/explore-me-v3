import { ArrowUpRight } from "lucide-react";
import type { Job } from "@/lib/content/schema";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Tags } from "@/components/ui/Tags";
import { ExperienceTabs } from "./ExperienceTabs";

export function Experience({ title, jobs }: { title: string; jobs: Job[] }) {
  const panels = jobs.map((job) => (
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
      <ul className="mt-5 space-y-3 border-t border-dashed border-line pt-5">
        {job.points.map((p) => (
          <li key={p} className="relative pl-6 leading-relaxed text-muted">
            <span
              aria-hidden="true"
              className="absolute left-0 top-0 text-accent"
            >
              ▹
            </span>
            {p}
          </li>
        ))}
      </ul>
      <div className="mt-6">
        <Tags items={job.stack} label={`Technologies used at ${job.company}`} />
      </div>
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

/** "May 2025 — Present" → "2025–Now"; "Jan 2025 — Apr 2025" → "2025". */
function shortPeriod(period: string) {
  const years = period.match(/\d{4}/g) ?? [];
  if (years.length === 0) return period;
  const first = years[0];
  if (/present|now|current/i.test(period)) return `${first}–Now`;
  const last = years[years.length - 1];
  return first === last ? first : `${first}–${last}`;
}
