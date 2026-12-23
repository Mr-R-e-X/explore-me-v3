import { ArrowDownRight, FileText, MapPin } from "lucide-react";
import { resumeUrl } from "@/lib/content/helpers";
import type { Job, SiteContent } from "@/lib/content/schema";
import { ScrollSpyNav } from "@/components/layout/ScrollSpyNav";
import { Socials } from "@/components/layout/Socials";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

type Props = {
  profile: SiteContent["profile"];
  years: number;
  current: Job | undefined;
};

export function Intro({ profile, years, current }: Props) {
  return (
    <div className="flex flex-col pt-14 no-scrollbar lg:sticky lg:top-0 lg:h-dvh lg:justify-between lg:overflow-y-auto lg:py-12 lg:short:py-8">
      <div>
        <p className="label flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="inline-flex items-center gap-2 whitespace-nowrap">
            <span aria-hidden="true" className="inline-block size-1.5 rounded-full bg-accent" />
            Software Engineer
            <span aria-hidden="true">·</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <MapPin className="size-3 shrink-0" aria-hidden="true" />
            {profile.location}
          </span>
        </p>
        <h1 className="mt-5 lg:short:mt-3 text-5xl font-semibold tracking-tight sm:text-6xl lg:text-5xl xl:text-6xl">
          {profile.name}
        </h1>
        <p className="mt-4 lg:short:mt-3 text-xl font-medium tracking-tight sm:text-2xl">
          {profile.role}.{" "}
          <span className="text-accent-ink">{profile.headline}</span>
        </p>
        <p className="mt-4 max-w-md leading-relaxed text-muted lg:short:mt-3 lg:short:text-sm">{profile.pitch}</p>

        <div className="bp-frame mt-6 flex max-w-md items-center gap-5 px-5 py-4 lg:short:mt-4 lg:short:py-3">
          <p className="flex shrink-0 flex-col">
            <span className="font-mono text-3xl font-medium tracking-tight">{years}+</span>
            <span className="text-xs text-muted">years of experience</span>
          </p>
          <span aria-hidden="true" className="h-10 w-px bg-line" />
          {current && (
            <p className="text-sm leading-relaxed text-muted">
              Currently {current.role} at{" "}
              {current.url ? (
                <a
                  href={current.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink underline decoration-accent/40 underline-offset-4 hover:decoration-accent"
                >
                  {current.company}
                </a>
              ) : (
                <span className="text-ink">{current.company}</span>
              )}
              .
            </p>
          )}
        </div>

        <div className="mt-6 flex flex-wrap gap-3 lg:short:mt-4">
          <a
            href="#experience"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-medium text-on-accent transition-opacity hover:opacity-90"
          >
            View experience
            <ArrowDownRight className="size-4" aria-hidden="true" />
          </a>
          <a
            href={resumeUrl(profile)}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong px-5 text-sm font-medium transition-colors hover:border-accent hover:text-accent-ink"
          >
            <FileText className="size-4" aria-hidden="true" />
            Resume (PDF)
          </a>
        </div>

        <ScrollSpyNav />
      </div>

      <div className="mt-8 hidden items-center gap-3 lg:flex lg:short:mt-5">
        <Socials profile={profile} />
        <span aria-hidden="true" className="h-5 w-px bg-line" />
        <ThemeToggle />
      </div>
    </div>
  );
}
