"use client";

import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type AnimationPlaybackControls,
} from "motion/react";
import { ArrowRight } from "lucide-react";
import {
  Children,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FocusEvent,
  type ReactNode,
} from "react";

type Props = {
  /** Accessible name for the card row. */
  label: string;
  /** Shown above the row; stays on screen while the row is pinned. */
  heading?: ReactNode;
  children: ReactNode;
};

/** Sections slide up by this much as they enter (`.reveal`), which moves a link's target by as much. */
const REVEAL_SHIFT = 24;

/** Desktop with enough height and motion allowed: pin + scroll sideways. Otherwise: swipe row. */
const PINNED_QUERY =
  "(min-width: 1024px) and (min-height: 760px) and (prefers-reduced-motion: no-preference)";

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(PINNED_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/** False on the server and during hydration, then the real value — no hydration mismatch. */
function usePinnedMode() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(PINNED_QUERY).matches,
    () => false,
  );
}

/**
 * Cards can style themselves for the pinned layout with `group-data-[pinned]/hs:*`.
 *
 * A row of cards. On desktop, vertical scrolling moves the row horizontally while the
 * section is pinned, then normal vertical scrolling resumes; a horizontal trackpad swipe or
 * a drag moves it too. On smaller or shorter
 * screens (or with reduced motion) it's a native swipe row with scroll-snap.
 */
export function HorizontalScroller({ label, heading, children }: Props) {
  const items = Children.toArray(children);
  const pinned = usePinnedMode();
  // Set when the cards are too tall to fit a pinned screen; retried after a resize.
  const [tooTall, setTooTall] = useState(false);
  useEffect(() => {
    if (!tooTall) return;
    const retry = () => setTooTall(false);
    window.addEventListener("resize", retry, { once: true });
    return () => window.removeEventListener("resize", retry);
  }, [tooTall]);

  if (pinned && !tooTall && items.length > 1) {
    return <PinnedRow label={label} heading={heading} items={items} onTooTall={() => setTooTall(true)} />;
  }
  return <SwipeRow label={label} heading={heading} items={items} />;
}

type RowProps = { label: string; heading?: ReactNode; items: ReactNode[] };

function PinnedRow({ label, heading, items, onTooTall }: RowProps & { onTooTall: () => void }) {
  const outerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const onTooTallRef = useRef(onTooTall);
  useEffect(() => {
    onTooTallRef.current = onTooTall;
  });
  const trackRef = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  // The panel is only as tall as its content and sticks centred on the screen, so the page keeps
  // its usual gap above and below the row.
  const [pin, setPin] = useState({ top: 0, height: 0 });
  const pinTopRef = useRef(0);
  const [active, setActive] = useState(0);
  const count = items.length;

  // Horizontal distance to travel = overflow of the track beyond its visible width.
  const dist = useMotionValue(0);
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const panel = panelRef.current;
    // Links to the section land where the row starts to move, not partway through it.
    const section = track.closest("section");
    const measure = () => {
      if (panel) {
        const height = panel.offsetHeight;
        // If the panel can't fit one screen with a little room, pinning would cut cards off: fall back.
        if (height + 48 > window.innerHeight) {
          onTooTallRef.current();
          return;
        }
        const top = Math.round((window.innerHeight - height) / 2);
        pinTopRef.current = top;
        setPin((p) => (p.top === top && p.height === height ? p : { top, height }));
        if (section) section.style.scrollMarginTop = `${top + REVEAL_SHIFT}px`;
      }
      const d = Math.max(0, track.scrollWidth - track.clientWidth);
      setDistance(d);
      dist.set(d);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    if (panel) ro.observe(panel);
    Array.from(track.children).forEach((c) => ro.observe(c));
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      if (section) section.style.scrollMarginTop = "";
    };
  }, [dist, count]);

  const { scrollYProgress } = useScroll({
    target: outerRef,
    offset: [`start ${pin.top}px`, `end ${pin.top + pin.height}px`],
  });
  const rawX = useTransform([scrollYProgress, dist], ([p, d]: number[]) => -p * d);
  const x = useSpring(rawX, { stiffness: 500, damping: 50, mass: 0.3 });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    setActive(Math.min(count - 1, Math.max(0, Math.round(p * (count - 1)))));
  });

  // Swipe + drag on desktop: a horizontal trackpad swipe or a mouse/pen/touch drag moves
  // the page's vertical scroll position, which drives the row (so scroll and swipe agree).
  useEffect(() => {
    const panel = panelRef.current;
    const track = trackRef.current;
    const outer = outerRef.current;
    if (!panel || !track || !outer) return;

    // Page position at which the row starts to move.
    const outerTop = () => outer.getBoundingClientRect().top + window.scrollY - pinTopRef.current;
    let snapTimer: ReturnType<typeof setTimeout> | undefined;

    // Settle on the nearest card after a swipe/drag (vertical scrolling stays free).
    const snap = () => {
      const d = dist.get();
      if (d <= 0) return;
      const top = outerTop();
      const p = Math.min(1, Math.max(0, (window.scrollY - top) / d));
      const i = Math.round(p * (count - 1));
      window.scrollTo({ top: top + (i / (count - 1)) * d, behavior: "smooth" });
    };
    const scheduleSnap = () => {
      clearTimeout(snapTimer);
      snapTimer = setTimeout(snap, 160);
    };

    // An inner horizontally scrollable element (the screenshot slider) that can still move
    // in this direction keeps the gesture for itself.
    const innerCanScroll = (target: EventTarget | null, dx: number) => {
      let el = target instanceof Element ? target : null;
      while (el && el !== track) {
        // Only real scroll containers count (an overflow-hidden marquee track does not).
        const overflowX = el instanceof HTMLElement ? getComputedStyle(el).overflowX : "";
        if (
          el instanceof HTMLElement &&
          (overflowX === "auto" || overflowX === "scroll") &&
          el.scrollWidth > el.clientWidth + 1
        ) {
          const atStart = el.scrollLeft <= 0;
          const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1;
          if ((dx < 0 && !atStart) || (dx > 0 && !atEnd)) return true;
        }
        el = el.parentElement;
      }
      return false;
    };

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || e.deltaX === 0) return;
      if (innerCanScroll(e.target, e.deltaX)) return;
      e.preventDefault();
      window.scrollBy({ top: e.deltaX, behavior: "instant" });
      scheduleSnap();
    };

    let startX = 0;
    let startY = 0;
    let startScroll = 0;
    let pointerId: number | null = null;
    let dragging = false;
    let suppressClick = false;

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      startScroll = window.scrollY;
      dragging = false;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      const dx = e.clientX - startX;
      if (!dragging) {
        // Start a drag only for clearly horizontal movement.
        if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - startY)) return;
        dragging = true;
        track.setPointerCapture(e.pointerId);
        track.dataset.dragging = "";
        clearTimeout(snapTimer);
      }
      window.scrollTo({ top: startScroll - dx, behavior: "instant" });
    };
    const onPointerEnd = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      pointerId = null;
      if (!dragging) return;
      dragging = false;
      suppressClick = true;
      delete track.dataset.dragging;
      if (track.hasPointerCapture(e.pointerId)) track.releasePointerCapture(e.pointerId);
      snap();
    };
    // A drag that ends on a link or button must not also click it.
    const onClickCapture = (e: MouseEvent) => {
      if (!suppressClick) return;
      suppressClick = false;
      e.preventDefault();
      e.stopPropagation();
    };

    panel.addEventListener("wheel", onWheel, { passive: false });
    track.addEventListener("pointerdown", onPointerDown);
    track.addEventListener("pointermove", onPointerMove);
    track.addEventListener("pointerup", onPointerEnd);
    track.addEventListener("pointercancel", onPointerEnd);
    track.addEventListener("click", onClickCapture, true);
    return () => {
      clearTimeout(snapTimer);
      panel.removeEventListener("wheel", onWheel);
      track.removeEventListener("pointerdown", onPointerDown);
      track.removeEventListener("pointermove", onPointerMove);
      track.removeEventListener("pointerup", onPointerEnd);
      track.removeEventListener("pointercancel", onPointerEnd);
      track.removeEventListener("click", onClickCapture, true);
    };
  }, [count, dist]);

  // Tabbing to a link on an off-screen card: scroll the page to where that card is in view.
  function onFocus(e: FocusEvent<HTMLDivElement>) {
    const outer = outerRef.current;
    const target = e.target as HTMLElement;
    // Keyboard focus only: a mouse click on a card shouldn't move the page.
    if (!target.matches(":focus-visible")) return;
    const card = target.closest<HTMLElement>("[data-card]");
    if (!outer || !card) return;
    const i = Number(card.dataset.card);
    const top = outer.getBoundingClientRect().top + window.scrollY - pin.top + (i / (count - 1)) * distance;
    window.scrollTo({ top, behavior: "smooth" });
  }

  return (
    <div ref={outerRef} style={{ height: pin.height ? distance + pin.height : undefined }}>
      <div
        ref={panelRef}
        role="region"
        aria-label={label}
        data-pinned=""
        style={{ top: pin.top }}
        className="group/hs sticky flex flex-col overflow-x-clip"
      >
        {heading}
        <motion.div
          ref={trackRef}
          role="list"
          onFocus={onFocus}
          style={{ x }}
          className="flex cursor-grab touch-pan-y select-none items-stretch gap-6 will-change-transform data-dragging:cursor-grabbing"
        >
          {items.map((item, i) => (
            <div key={i} role="listitem" data-card={i} className="flex w-full shrink-0 [&>*]:w-full">
              {item}
            </div>
          ))}
        </motion.div>
        <div className="mt-5 flex items-center gap-4" aria-hidden="true">
          <div className="h-px flex-1 bg-line">
            <motion.div style={{ scaleX: scrollYProgress }} className="h-px origin-left bg-accent" />
          </div>
          <span className="label">Scroll or swipe</span>
          <span className="label tabular-nums">
            {String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </span>
        </div>
      </div>
    </div>
  );
}

function SwipeRow({ label, heading, items }: RowProps) {
  const multiple = items.length > 1;
  const listRef = useRef<HTMLDivElement>(null);
  const nudgeRef = useRef<AnimationPlaybackControls | null>(null);
  const reduceMotion = useReducedMotion();
  // "In focus": the top of the cards has reached the upper half of the screen, so they are what
  // the visitor is looking at (not the section above).
  const inFocus = useInView(listRef, { margin: "0px 0px -50% 0px" });
  const nudgedRef = useRef(false);
  const [index, setIndex] = useState(0);
  const [swiped, setSwiped] = useState(false);

  // Once, when the cards are in focus and the page has stopped scrolling: slide the cards left
  // and back, so the row reads as swipeable before anyone tries it. Scrolling straight past
  // does not use it up; it plays when the visitor comes back.
  useEffect(() => {
    if (!multiple || !inFocus || reduceMotion || nudgedRef.current) return;
    let timer = 0;
    const play = () => {
      const list = listRef.current;
      if (!list || nudgedRef.current) return;
      nudgedRef.current = true;
      if (list.scrollLeft > 0) return; // already swiped
      nudgeRef.current = animate(
        Array.from(list.children) as HTMLElement[],
        { x: [0, -64, 0, -24, 0] },
        { duration: 1.6, ease: "easeInOut", times: [0, 0.35, 0.65, 0.82, 1] },
      );
    };
    const waitForStill = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(play, 350);
    };
    waitForStill();
    window.addEventListener("scroll", waitForStill, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", waitForStill);
    };
  }, [multiple, inFocus, reduceMotion]);

  // Leave no half-finished nudge behind on unmount.
  useEffect(() => {
    const list = listRef.current;
    return () => {
      if (nudgeRef.current && list) stopNudge(nudgeRef.current, Array.from(list.children) as HTMLElement[]);
    };
  }, []);

  const cancelNudge = () => {
    const list = listRef.current;
    if (nudgeRef.current && list) stopNudge(nudgeRef.current, Array.from(list.children) as HTMLElement[]);
    nudgeRef.current = null;
  };

  const onScroll = () => {
    const list = listRef.current;
    const first = list?.firstElementChild as HTMLElement | null;
    if (!list || !first) return;
    const step = first.offsetWidth + parseFloat(getComputedStyle(list).columnGap || "0");
    setIndex(Math.min(items.length - 1, Math.round(list.scrollLeft / step)));
    if (list.scrollLeft > 4) setSwiped(true);
  };

  const hintMoving = !swiped && !reduceMotion;

  return (
    <div role="region" aria-label={label}>
      {heading}
      {multiple && (
        <div className="-mt-4 mb-4 flex items-center justify-between gap-4" aria-hidden="true">
          <p className="label inline-flex items-center gap-2">
            Swipe
            <motion.span
              className="inline-flex text-accent-ink"
              animate={hintMoving ? { x: [0, 6, 0] } : { x: 0 }}
              transition={hintMoving ? { duration: 1.1, repeat: Infinity, ease: "easeInOut" } : { duration: 0.2 }}
            >
              <ArrowRight className="size-3.5" />
            </motion.span>
          </p>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              {items.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === index ? "w-5 bg-accent" : "w-1.5 bg-line-strong"
                  }`}
                />
              ))}
            </div>
            <span className="label tabular-nums">
              {String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
            </span>
          </div>
        </div>
      )}
      <div
        ref={listRef}
        role="list"
        onScroll={multiple ? onScroll : undefined}
        onPointerDown={multiple ? cancelNudge : undefined}
        onTouchStart={multiple ? cancelNudge : undefined}
        className={
          multiple
            ? "no-scrollbar -mx-4 flex snap-x snap-mandatory items-stretch gap-4 overflow-x-auto overscroll-x-contain scroll-px-4 px-4 pb-2 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:scroll-px-0 lg:px-0"
            : "flex"
        }
      >
        {items.map((item, i) => (
          <div
            key={i}
            role="listitem"
            data-card={i}
            className="flex w-full shrink-0 snap-start snap-always [&>*]:w-full"
          >
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}

function stopNudge(controls: AnimationPlaybackControls, cards: HTMLElement[]) {
  controls.stop();
  for (const card of cards) card.style.transform = "";
}
