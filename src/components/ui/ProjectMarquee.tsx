"use client";

import { motion, useAnimationFrame, useInView, useMotionValue, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { SlideImage } from "./ProjectSlider";

type Props = {
  title: string;
  images: SlideImage[];
  /** Size of each screenshot frame (width follows the 16:10 aspect at a fixed height on desktop). */
  frameClassName?: string;
  /** Glide speed in px per second. */
  speed?: number;
};

const SIZES = "(min-width: 640px) 460px, 82vw";
const DEFAULT_FRAME = "aspect-16/10 w-[78vw] sm:w-[420px] lg:w-[calc(26vh*1.6)]";

/** Wrap v into (-w, 0] so the track loops seamlessly. */
function wrap(v: number, w: number) {
  if (w <= 0) return 0;
  const r = v % w;
  return r > 0 ? r - w : r;
}

/**
 * Display-only strip of screenshots gliding in an endless loop, each with its caption and tag.
 * No controls: it slows to a stop on hover and while off screen. With reduced motion (or a
 * single image) it stays still.
 */
export function ProjectMarquee({ title, images, frameClassName = DEFAULT_FRAME, speed = 70 }: Props) {
  const reduce = useReducedMotion();
  const still = !!reduce || images.length < 2;
  const viewportRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const [copies, setCopies] = useState(still ? 1 : 2);
  const [hovered, setHovered] = useState(false);
  const inView = useInView(viewportRef, { margin: "100px" });

  const x = useMotionValue(0);
  const copyWidth = useRef(0);
  const current = useRef(speed);

  // Measure one copy of the set; render enough copies to always cover the viewport.
  useEffect(() => {
    const viewport = viewportRef.current;
    const copy = copyRef.current;
    if (!viewport || !copy || still) return;
    const measure = () => {
      copyWidth.current = copy.offsetWidth;
      x.set(wrap(x.get(), copyWidth.current));
      const needed = copyWidth.current > 0 ? Math.ceil(viewport.clientWidth / copyWidth.current) + 1 : 2;
      setCopies(Math.max(2, needed));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(viewport);
    ro.observe(copy);
    return () => ro.disconnect();
  }, [x, still]);

  const target = still || hovered || !inView ? 0 : speed;

  useAnimationFrame((_, delta) => {
    if (still || copyWidth.current <= 0) return;
    const dt = Math.min(delta, 64) / 1000;
    // Ease toward the target speed so stops and starts feel smooth.
    current.current += (target - current.current) * Math.min(1, dt * 3);
    if (Math.abs(current.current) < 0.01 && target === 0) return;
    x.set(wrap(x.get() - current.current * dt, copyWidth.current));
  });

  const renderSet = (copy: number) => (
    <div
      key={copy}
      ref={copy === 0 ? copyRef : undefined}
      aria-hidden={copy > 0 ? true : undefined}
      role={copy === 0 ? "list" : undefined}
      aria-label={copy === 0 ? `${title} screenshots` : undefined}
      className="flex shrink-0 gap-4 pr-4"
    >
      {images.map((img) => (
        <figure key={img.id} role={copy === 0 ? "listitem" : undefined} className="flex shrink-0 flex-col">
          <div className={`${frameClassName} overflow-hidden rounded-md border border-line bg-surface`}>
            {/* eslint-disable-next-line @next/next/no-img-element -- same-origin URLs with a server-built srcSet */}
            <img
              src={img.src}
              srcSet={img.srcSet}
              sizes={img.srcSet ? SIZES : undefined}
              alt={copy === 0 ? img.alt : ""}
              width={1280}
              height={800}
              loading="lazy"
              decoding="async"
              draggable={false}
              className={`size-full object-cover object-top ${img.darkSrc ? "dark:hidden" : ""}`}
            />
            {/* Dark-theme capture: hidden (and so never fetched, being lazy) unless the site is dark. */}
            {img.darkSrc && (
              // eslint-disable-next-line @next/next/no-img-element -- same-origin URLs with a server-built srcSet
              <img
                src={img.darkSrc}
                srcSet={img.darkSrcSet}
                sizes={img.darkSrcSet ? SIZES : undefined}
                alt={copy === 0 ? img.alt : ""}
                width={1280}
                height={800}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="hidden size-full object-cover object-top dark:block"
              />
            )}
          </div>
          {(img.caption || img.tag) && (
            <figcaption className="mt-2 flex w-0 min-w-full items-center gap-2 text-sm">
              {img.caption && <span className="truncate font-medium text-ink">{img.caption}</span>}
              {img.tag && (
                <span className="shrink-0 rounded-full border border-accent/40 px-2 py-0.5 font-mono text-[11px] leading-none text-accent-ink">
                  {img.tag}
                </span>
              )}
            </figcaption>
          )}
        </figure>
      ))}
    </div>
  );

  return (
    <div
      ref={viewportRef}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      className="select-none overflow-hidden mask-[linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]"
    >
      <motion.div style={{ x }} className="flex w-max will-change-transform">
        {Array.from({ length: copies }, (_, c) => renderSet(c))}
      </motion.div>
    </div>
  );
}
