"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";

type Tab = { id: string; label: string; years: string };

// WAI-ARIA tabs: roving tabindex + arrow/Home/End keys. Panels are rendered by
// the server and passed in, so all content is in the initial HTML.
export function ExperienceTabs({
  tabs,
  panels,
}: {
  tabs: Tab[];
  panels: ReactNode[];
}) {
  const [selected, setSelected] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  // On narrow screens the timeline scrolls sideways: keep the chosen stop in view.
  function select(i: number) {
    setSelected(i);
    const tab = refs.current[i];
    const rail = tab?.parentElement;
    if (!tab || !rail || rail.scrollWidth <= rail.clientWidth) return;
    const target = tab.offsetLeft - (rail.clientWidth - tab.offsetWidth) / 2;
    rail.scrollTo({ left: target, behavior: "smooth" });
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const last = tabs.length - 1;
    const keys: Record<string, number> = {
      ArrowDown: selected === last ? 0 : selected + 1,
      ArrowRight: selected === last ? 0 : selected + 1,
      ArrowUp: selected === 0 ? last : selected - 1,
      ArrowLeft: selected === 0 ? last : selected - 1,
      Home: 0,
      End: last,
    };
    if (!(e.key in keys)) return;
    e.preventDefault();
    const next = keys[e.key];
    select(next);
    refs.current[next]?.focus({ preventScroll: true });
  }

  // Up to four stops share the width evenly, so the whole timeline fits on a phone without
  // scrolling; a longer history scrolls sideways instead.
  const fits = tabs.length <= 4;

  return (
    <div>
      {/* Timeline: one stop per company, newest first. */}
      <div
        role="tablist"
        aria-label="Companies"
        aria-orientation="horizontal"
        onKeyDown={onKeyDown}
        className={
          fits
            ? "relative grid pt-1.5"
            : "no-scrollbar relative -mx-4 flex overflow-x-auto px-4 pt-1.5 sm:mx-0 sm:px-0"
        }
        style={
          fits
            ? { gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }
            : undefined
        }
      >
        {tabs.map((tab, i) => {
          const isSel = i === selected;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              id={`tab-${tab.id}`}
              role="tab"
              type="button"
              aria-selected={isSel}
              aria-controls={`panel-${tab.id}`}
              tabIndex={isSel ? 0 : -1}
              onClick={() => select(i)}
              className={`group relative flex min-h-11 flex-col items-start gap-1 pb-2 pt-5 text-left ${
                fits
                  ? "min-w-0 pr-2 sm:pr-4"
                  : "min-w-[8.5rem] flex-1 shrink-0 pr-4"
              }`}
            >
              {/* Rail segment and stop */}
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 top-0 h-px transition-colors ${isSel ? "bg-accent" : "bg-line-strong"}`}
              />
              <span
                aria-hidden="true"
                className={`absolute left-0 top-0 size-3 -translate-y-1/2 rounded-full border-2 transition-all ${
                  isSel
                    ? "scale-110 border-accent bg-accent ring-4 ring-accent-soft"
                    : "border-line-strong bg-surface group-hover:border-accent"
                }`}
              />
              <span
                className={`grow font-mono transition-colors ${
                  fits
                    ? "text-xs leading-snug sm:whitespace-nowrap sm:text-[13px]"
                    : "whitespace-nowrap text-[13px]"
                } ${
                  isSel ? "text-accent-ink" : "text-muted group-hover:text-ink"
                }`}
              >
                {tab.label}
              </span>
              <span className="label whitespace-nowrap max-sm:tracking-[0.06em]">
                {tab.years}
              </span>
            </button>
          );
        })}
      </div>

      {panels.map((panel, i) => (
        <div
          key={tabs[i].id}
          id={`panel-${tabs[i].id}`}
          role="tabpanel"
          aria-labelledby={`tab-${tabs[i].id}`}
          hidden={i !== selected}
          tabIndex={0}
          className="bp-frame mt-6 p-5 focus-visible:outline-offset-4 sm:p-7"
        >
          {panel}
        </div>
      ))}
      <noscript>
        <style>{`[role=tabpanel]{display:block!important}`}</style>
      </noscript>
    </div>
  );
}
