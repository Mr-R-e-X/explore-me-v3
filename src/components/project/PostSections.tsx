import type { ReactNode } from "react";
import type { StorySection } from "@/lib/content/schema";
import { StackPanel, ToolGrid } from "./StackPanel";

type Of<K extends StorySection["kind"]> = Extract<StorySection, { kind: K }>;

/** Reading column: about 68 characters. Figures around it use the full width. */
const prose = "max-w-[42rem] text-[1.0625rem] leading-[1.75] text-muted";

export function PostSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="max-w-[42rem] text-balance text-2xl font-semibold tracking-tight sm:text-3xl">
        {title}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

/** A blank line starts a new paragraph; a single line break stays a line break. */
function Paragraphs({ text }: { text: string }) {
  return text
    .split(/\n\s*\n/)
    .filter((p) => p.trim())
    .map((p, i) => (
      <p key={i} className="whitespace-pre-line">
        {p.trim()}
      </p>
    ));
}

export function Prose({ text }: { text: string }) {
  return (
    <div className={`${prose} space-y-5`}>
      <Paragraphs text={text} />
    </div>
  );
}

function Stats({ items, note }: Of<"stats">) {
  return (
    <>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-8 xl:grid-cols-4">
        {items.map((s) => (
          <div key={s.id} className="flex flex-col-reverse justify-end border-t border-line-strong pt-4">
            <dt className="mt-1.5 text-sm leading-snug text-muted">{s.label}</dt>
            <dd className="text-3xl font-semibold tracking-tight sm:text-4xl">{s.value}</dd>
          </div>
        ))}
      </dl>
      {note && <p className="mt-6 text-sm text-muted">{note}</p>}
    </>
  );
}

function Parts({ intro, items }: Of<"parts">) {
  return (
    <>
      {intro && <p className={prose}>{intro}</p>}
      <div className={`space-y-10 ${intro ? "mt-10" : ""}`}>
        {items.map((part) => (
          <div key={part.id}>
            <h3 className="text-xl font-semibold tracking-tight">{part.title}</h3>
            <div className="mt-3">
              <Prose text={part.body} />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function Decisions({ items }: Of<"decisions">) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {items.map((d) => (
        <li key={d.id} className="grid gap-x-8 gap-y-3 py-7 md:grid-cols-[14rem_1fr]">
          <h3 className="text-lg font-semibold leading-snug tracking-tight">{d.title}</h3>
          <div className="space-y-3 leading-relaxed text-muted">
            <Paragraphs text={d.body} />
            {d.cost && (
              <p>
                <span className="font-medium text-ink">The cost: </span>
                {d.cost}
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

function Points({ items }: Of<"points">) {
  return (
    <ul className="max-w-[42rem] space-y-7">
      {items.map((l) => (
        <li key={l.id}>
          <h3 className="text-lg font-semibold tracking-tight">{l.title}</h3>
          <div className="mt-1.5 space-y-3 leading-relaxed text-muted">
            <Paragraphs text={l.body} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** One block of the story, drawn the way its kind asks for. */
export function StoryBody({ section, project }: { section: StorySection; project: { title: string; stack: string[] } }) {
  switch (section.kind) {
    case "text":
      return <Prose text={section.body} />;
    case "parts":
      return <Parts {...section} />;
    case "decisions":
      return <Decisions {...section} />;
    case "points":
      return <Points {...section} />;
    case "stats":
      return <Stats {...section} />;
    case "stack":
      return section.groups.length > 0 ? (
        <StackPanel lead={section.lead} groups={section.groups} />
      ) : (
        <ToolGrid lead={section.lead} items={project.stack} label={`${project.title} tech stack`} />
      );
  }
}
