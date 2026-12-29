"use client";

import { useState, type ReactNode } from "react";
import type { Story, StorySection } from "@/lib/content/schema";
import { newId, useField, useHasError, type Path } from "./editor-context";
import { ObjectList, SelectField, StringList, TextArea, TextField } from "./fields";

type Kind = StorySection["kind"];

const PARAGRAPHS = "Leave a blank line to start a new paragraph.";

const newItem = () => ({ id: newId("item"), title: "", body: "" });

const kinds: Record<Kind, { name: string; hint: string; create: () => StorySection }> = {
  text: {
    name: "Text",
    hint: "A heading and paragraphs",
    create: () => ({ ...base("The challenge"), kind: "text", body: "" }),
  },
  parts: {
    name: "Titled parts",
    hint: "Several headings, each with its own text",
    create: () => ({ ...base("What I built"), kind: "parts", intro: "", items: [newItem()] }),
  },
  points: {
    name: "Short points",
    hint: "A compact list, such as lessons",
    create: () => ({ ...base("What I learned"), kind: "points", items: [newItem()] }),
  },
  decisions: {
    name: "Decisions",
    hint: "A choice, the reason and its cost",
    create: () => ({ ...base("Decisions"), kind: "decisions", items: [{ ...newItem(), cost: "" }] }),
  },
  stats: {
    name: "Numbers",
    hint: "Big figures with a label",
    create: () => ({
      ...base("At a glance"),
      kind: "stats",
      items: [{ id: newId("stat"), value: "", label: "" }],
      note: "",
    }),
  },
  stack: {
    name: "Tech stack",
    hint: "Tools with their logos, in columns",
    create: () => ({ ...base("Under the hood"), kind: "stack", lead: "", groups: [] }),
  },
};

function base(label: string) {
  return { id: newId("section"), label, title: label };
}

const addSection = (Object.keys(kinds) as Kind[]).map((kind) => ({
  label: kinds[kind].name,
  hint: kinds[kind].hint,
  create: kinds[kind].create,
}));

/** A project's fields in two tabs: what its card uses, and the page it opens. */
export function ProjectTabs({ path, children }: { path: Path; children: ReactNode }) {
  const [tab, setTab] = useState<"details" | "page">("details");
  const storyPath = [...path, "story"];
  const pageHasError = useHasError(storyPath);
  const detailsHaveError = useHasError(path, storyPath);
  const tabs = [
    { id: "details", label: "Details", hasError: detailsHaveError },
    { id: "page", label: "Project page", hasError: pageHasError },
  ] as const;

  return (
    <>
      <div role="group" aria-label="What to edit" className="flex gap-5 border-b border-line">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`-mb-px min-h-10 border-b-2 text-sm font-medium transition-colors ${
              tab === t.id ? "border-accent text-ink" : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {t.label}
            {t.hasError && <span className="ml-2 text-xs text-red-600 dark:text-red-400">Needs fixing</span>}
          </button>
        ))}
      </div>
      {tab === "details" ? children : <StoryFields path={storyPath} />}
    </>
  );
}

function StoryFields({ path }: { path: Path }) {
  return (
    <>
      <p className="text-sm text-muted">
        The page that opens from the card. It starts with the summary from Details, then shows the sections below in
        this order.
      </p>
      <TextField path={[...path, "headline"]} label="Headline" hint="The large title. Leave empty to use the project’s title." />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField path={[...path, "year"]} label="Year (optional)" />
        <SelectField
          path={[...path, "screenshots"]}
          label="Note about the screenshots"
          options={[
            { value: "dummy", label: "They show dummy data" },
            { value: "public", label: "They show the public website" },
            { value: "none", label: "No note" },
          ]}
        />
      </div>

      <h3 className="label pt-2">Facts under the headline</h3>
      <ObjectList<Story["facts"][number]>
        path={[...path, "facts"]}
        label="Fact"
        addLabel="Add fact"
        itemTitle={(f) => [f.label, f.value].filter(Boolean).join(": ")}
        create={() => ({ id: newId("fact"), label: "", value: "" })}
      >
        {(i) => (
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField path={[...path, "facts", i, "label"]} label="Label" placeholder="Role" />
            <TextField path={[...path, "facts", i, "value"]} label="Value" />
          </div>
        )}
      </ObjectList>

      <h3 className="label pt-2">Sections</h3>
      <ObjectList<StorySection>
        path={[...path, "sections"]}
        label="Section"
        itemTitle={(s) => s.title}
        itemNote={(s) => kinds[s.kind].name}
        addLabel="Add a section"
        create={addSection}
      >
        {(i) => <SectionFields path={[...path, "sections", i]} />}
      </ObjectList>
    </>
  );
}

function SectionFields({ path }: { path: Path }) {
  const { value: kind } = useField<Kind>([...path, "kind"]);
  const at = (...rest: Path) => [...path, ...rest];

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField path={at("title")} label="Heading" />
        <TextField path={at("label")} label="Name in “On this page”" hint="Keep it to two or three words." />
      </div>

      {kind === "text" && <TextArea path={at("body")} label="Text" rows={8} hint={PARAGRAPHS} />}

      {kind === "parts" && <TextArea path={at("intro")} label="Introduction (optional)" rows={3} />}

      {(kind === "parts" || kind === "points" || kind === "decisions") && (
        <ObjectList<{ id: string; title: string; body: string }>
          path={at("items")}
          label={kind === "parts" ? "Part" : kind === "points" ? "Point" : "Decision"}
          addLabel={kind === "parts" ? "Add part" : kind === "points" ? "Add point" : "Add decision"}
          itemTitle={(item) => item.title}
          create={() => (kind === "decisions" ? { ...newItem(), cost: "" } : newItem())}
        >
          {(i) => (
            <>
              <TextField path={at("items", i, "title")} label={kind === "decisions" ? "The choice" : "Heading"} />
              <TextArea
                path={at("items", i, "body")}
                label={kind === "decisions" ? "Why" : "Text"}
                rows={kind === "parts" ? 6 : 4}
                hint={PARAGRAPHS}
              />
              {kind === "decisions" && <TextArea path={at("items", i, "cost")} label="The cost (optional)" rows={2} />}
            </>
          )}
        </ObjectList>
      )}

      {kind === "stats" && (
        <>
          <ObjectList<{ id: string; value: string; label: string }>
            path={at("items")}
            label="Number"
            addLabel="Add number"
            itemTitle={(s) => [s.value, s.label].filter(Boolean).join(" ")}
            create={() => ({ id: newId("stat"), value: "", label: "" })}
          >
            {(i) => (
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField path={at("items", i, "value")} label="Number" placeholder="99.9%" />
                <TextField path={at("items", i, "label")} label="What it counts" />
              </div>
            )}
          </ObjectList>
          <TextArea path={at("note")} label="Note below the numbers (optional)" rows={2} />
        </>
      )}

      {kind === "stack" && (
        <>
          <TextArea path={at("lead")} label="Introduction (optional)" rows={3} />
          <p className="text-xs text-muted">
            Four columns fit side by side. With no columns, the page shows the Tech list from Details.
          </p>
          <ObjectList<{ id: string; label: string; items: string[] }>
            path={at("groups")}
            label="Column"
            addLabel="Add column"
            itemTitle={(g) => g.label}
            create={() => ({ id: newId("group"), label: "", items: [] })}
          >
            {(i) => (
              <>
                <TextField path={at("groups", i, "label")} label="Column name" />
                <StringList path={at("groups", i, "items")} label="Tool" addLabel="Add tool" />
              </>
            )}
          </ObjectList>
        </>
      )}
    </>
  );
}
