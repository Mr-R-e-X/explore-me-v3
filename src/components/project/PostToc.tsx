"use client";

import { ArrowLeft, ChevronDown } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export type TocItem = { id: string; label: string };

/** "On this page": a sticky list with the current section marked, or a fold-out on small screens. */
export function PostToc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState(items[0]?.id);
  const foldRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: "-20% 0px -70% 0px" },
    );
    for (const { id } of items) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [items]);

  const list = (
    <ol>
      {items.map((item) => {
        const on = item.id === active;
        return (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              aria-current={on ? "location" : undefined}
              onClick={() => foldRef.current?.removeAttribute("open")}
              className={`flex min-h-10 items-center border-l pl-4 text-sm transition-colors hover:text-ink lg:min-h-8 ${
                on ? "border-accent text-ink" : "border-line text-muted"
              }`}
            >
              {item.label}
            </a>
          </li>
        );
      })}
    </ol>
  );

  return (
    <>
      <nav aria-label="On this page" className="sticky top-12 hidden self-start lg:block">
        <p className="label mb-4">On this page</p>
        {list}
        <Link
          href="/#projects"
          className="group/back mt-6 inline-flex min-h-10 items-center gap-2 text-sm text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-4 transition-transform group-hover/back:-translate-x-1" aria-hidden="true" />
          All projects
        </Link>
      </nav>
      <details ref={foldRef} className="group/toc border-y border-line lg:hidden">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between text-sm font-medium [&::-webkit-details-marker]:hidden">
          On this page
          <ChevronDown className="size-4 text-muted transition-transform group-open/toc:rotate-180" aria-hidden="true" />
        </summary>
        <nav aria-label="On this page" className="pb-4">{list}</nav>
      </details>
    </>
  );
}
