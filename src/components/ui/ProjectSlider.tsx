"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";

export type SlideImage = {
  id: string;
  src: string;
  srcSet?: string;
  alt: string;
  caption: string;
  tag?: string;
  /** Dark-theme capture of the same screen. When set, `src` is shown in light mode only. */
  darkSrc?: string;
  darkSrcSet?: string;
};

type Props = {
  title: string;
  images: SlideImage[];
  /** Load the first slide eagerly (above-the-fold card). */
  priority?: boolean;
  /** Sizing for each slide frame (default 16:10). */
  frameClassName?: string;
};

const SIZES = "(min-width: 1024px) 590px, (min-width: 768px) 720px, 100vw";

/** Scroll-snap screenshot carousel: swipe / trackpad natively, plus buttons, dots and arrow keys. */
export function ProjectSlider({ title, images, priority = false, frameClassName = "aspect-16/10" }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const count = images.length;
  const multiple = count > 1;

  // Track which slide is in view (covers swipes and trackpad scrolls, not just button clicks).
  useEffect(() => {
    const track = trackRef.current;
    if (!track || !multiple) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const i = slideRefs.current.indexOf(entry.target as HTMLDivElement);
            if (i >= 0) setActive(i);
          }
        }
      },
      { root: track, threshold: 0.6 },
    );
    slideRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, [multiple, count]);

  function goTo(index: number) {
    const track = trackRef.current;
    if (!track) return;
    const i = (index + count) % count;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({ left: i * track.clientWidth, behavior: reduce ? "auto" : "smooth" });
    setActive(i);
  }

  function onKeyDown(e: KeyboardEvent) {
    if (!multiple) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(active + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(active - 1);
    }
  }

  const navButton =
    "absolute top-1/2 z-10 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-line-strong bg-surface/90 text-ink shadow-sm backdrop-blur transition hover:border-accent hover:text-accent-ink focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100";

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={`${title} screenshots`}
      onKeyDown={onKeyDown}
      className="w-full"
    >
      <div className="group relative">
        <div
          ref={trackRef}
          tabIndex={multiple ? 0 : undefined}
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-md border border-line bg-surface outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {images.map((img, i) => (
            <div
              key={img.id}
              ref={(el) => {
                slideRefs.current[i] = el;
              }}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              className={`${frameClassName} w-full shrink-0 snap-center snap-always`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- same-origin /cdn URLs (proxied to Cloudinary) with server-built srcSet, like the About photo */}
              <img
                src={img.src}
                srcSet={img.srcSet}
                sizes={img.srcSet ? SIZES : undefined}
                alt={img.alt}
                width={1280}
                height={800}
                loading={priority && i === 0 ? "eager" : "lazy"}
                fetchPriority={priority && i === 0 ? "high" : "auto"}
                decoding="async"
                draggable={false}
                className="size-full object-contain"
              />
            </div>
          ))}
        </div>

        {multiple && (
          <>
            <button type="button" aria-label="Previous screenshot" onClick={() => goTo(active - 1)} className={`${navButton} left-3`}>
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button type="button" aria-label="Next screenshot" onClick={() => goTo(active + 1)} className={`${navButton} right-3`}>
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {(multiple || images[active]?.caption || images[active]?.tag) && (
        <div className="mt-3 flex items-start justify-between gap-4">
          <p aria-live="polite" className="flex min-h-5 flex-wrap items-center gap-2 text-sm leading-snug text-muted">
            {images[active]?.caption}
            {images[active]?.tag && (
              <span className="rounded-full border border-accent/40 px-2 py-0.5 font-mono text-[11px] leading-none text-accent-ink">
                {images[active].tag}
              </span>
            )}
          </p>
          {multiple && (
            <div className="flex shrink-0 items-center gap-3">
              <div className="flex items-center">
                {images.map((img, i) => (
                  <button
                    key={img.id}
                    type="button"
                    aria-label={`Go to screenshot ${i + 1}`}
                    aria-current={i === active ? "true" : undefined}
                    onClick={() => goTo(i)}
                    className="group/dot inline-flex size-6 items-center justify-center"
                  >
                    <span
                      aria-hidden="true"
                      className={`block h-1.5 rounded-full transition-all ${
                        i === active ? "w-4 bg-accent" : "w-1.5 bg-line-strong group-hover/dot:bg-muted"
                      }`}
                    />
                  </button>
                ))}
              </div>
              <span className="label tabular-nums" aria-hidden="true">
                {String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
