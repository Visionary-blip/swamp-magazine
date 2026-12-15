"use client";

import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";

import {
  createFeedPager,
  OPEN_PRODUCT_EVENT,
  PHONE,
  setPageSlide,
  useProductOverlay,
} from "@/features/transition";

import type { ProductNeighbors } from "../../lib/product-neighbors";

// A tap on a side arrow asks the page that is on screen to step, so it slides
// like a swipe does. `detail` is 1 for the next product, -1 for the previous.
export const PRODUCT_STEP_EVENT = "swamp:product-step";

// The same easing as the rows' vertical paging (see createFeedPager).
const EASE_CURVE = "cubic-bezier(0.22, 0.8, 0.3, 1)";
const SLIDE_BACK = `transform 300ms ${EASE_CURVE}`;
const SLIDE_MS = 380;
// How long the old page waits for the next one before giving up on it.
const ARRIVAL_TIMEOUT_MS = 8000;
// A swipe that travels this far turns the page; a shorter one settles back.
const COMMIT_PX = 56;
// How far the page follows a finger that is pulling past the first or last
// product, as a fraction of the drag.
const RUBBER = 0.3;
// A trackpad swipe has to travel this far sideways to turn the page.
const TRACKPAD_COMMIT_PX = 80;
// A trackpad keeps reporting as a swipe coasts; a gap this long ends it.
const TRACKPAD_QUIET_MS = 200;

// Module state for the same reason as `arrival`: a swipe that turned the page
// is still coasting when the next page mounts, and must not turn that one too.
const trackpad = { at: 0, across: 0, spent: false };

// The page being left, held on screen as a copy until the next one is ready, so
// the two can slide together with no bare background between them. Module state,
// because the page that picks it up is a different component instance.
type Departure = {
  copy: HTMLElement;
  // 1: the next product, arriving from the right.
  direction: 1 | -1;
  // Where a finger had already dragged the old page.
  offset: number;
  done: () => void;
};
let departure: Departure | null = null;

// A still of the page, pinned where the page is now.
function copyPage(page: HTMLElement, offset: number): HTMLElement {
  const box = page.getBoundingClientRect();
  const copy = page.cloneNode(true) as HTMLElement;
  copy.inert = true;
  copy.setAttribute("aria-hidden", "true");
  Object.assign(copy.style, {
    position: "fixed",
    top: `${box.top}px`,
    left: `${box.left - offset}px`,
    width: `${box.width}px`,
    height: `${box.height}px`,
    margin: "0",
    overflow: "hidden",
    zIndex: "95",
    transition: "none",
    transform: `translate3d(${offset}px, 0, 0)`,
  });
  document.body.append(copy);
  return copy;
}

// A product page, paged the way the landing grid is on a phone: the screen is
// pinned to the window and its poster and photographs are stops a swipe moves
// between, so nothing peeks in under the poster. From md up it is a plain
// scrolling page.
//
// A swipe to the side steps to the neighbouring product, left for the next and
// right for the previous. On a phone the page follows the finger, and once the
// next one is ready the two slide across together; wider screens do the same for
// a tablet's finger or a trackpad, without the following. Inside the
// landing's overlay the open page is swapped in place; on a page of its own it
// is a navigation.
export function ProductFeed({
  children,
  neighbors,
}: {
  children: ReactNode;
  neighbors: ProductNeighbors;
}) {
  const frame = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const overlay = useProductOverlay();
  const inOverlay = overlay !== null;
  // Read at gesture time, so the listeners (set up once) see the current ones.
  const latest = useRef({ neighbors, router, inOverlay });
  useEffect(() => {
    latest.current = { neighbors, router, inOverlay };
  });
  // A page already moving off the screen takes no further gesture.
  const leaving = useRef(false);

  // Slides this page in beside the one that was left.
  useLayoutEffect(() => {
    const element = frame.current;
    if (!element) return;

    function slideIn() {
      if (departure === null || !element) return;
      const { copy, direction, offset, done } = departure;
      departure = null;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        done();
        return;
      }
      const width = copy.offsetWidth;
      const timing = {
        duration: SLIDE_MS,
        easing: EASE_CURVE,
        fill: "forwards" as const,
      };
      copy.animate(
        [
          { transform: `translate3d(${offset}px, 0, 0)` },
          { transform: `translate3d(${-direction * width}px, 0, 0)` },
        ],
        timing,
      ).onfinish = done;
      element.animate(
        [
          { transform: `translate3d(${offset + direction * width}px, 0, 0)` },
          { transform: "translate3d(0, 0, 0)" },
        ],
        { duration: SLIDE_MS, easing: EASE_CURVE },
      );
    }

    // A page of its own mounts already on screen; in the overlay every product
    // is mounted and hidden, and this one is shown when it is swiped to.
    let visible = false;
    function check() {
      const now = !!element && element.getClientRects().length > 0;
      if (now && !visible) slideIn();
      visible = now;
    }
    check();
    const observer = new ResizeObserver(check);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = frame.current;
    if (!element || !track.current) return;
    const page = element;

    function neighbor(direction: 1 | -1) {
      const now = latest.current.neighbors;
      return direction > 0 ? now.next : now.previous;
    }

    function rest() {
      page.style.transition = SLIDE_BACK;
      page.style.transform = "translate3d(0, 0, 0)";
      setTimeout(() => {
        page.style.transition = "";
        page.style.transform = "";
      }, 320);
    }

    // Holds a copy of this page on screen and brings up the neighbour under it;
    // whichever page arrives slides them both.
    function step(direction: 1 | -1, offset = 0) {
      const target = neighbor(direction);
      if (!target || leaving.current) return;
      const { router: nav, inOverlay: overlaid } = latest.current;
      leaving.current = true;

      const copy = copyPage(page, offset);
      // Out of the way, so it does not show beside a dragged copy.
      page.style.visibility = "hidden";
      let finished = false;
      function done() {
        if (finished) return;
        finished = true;
        clearTimeout(giveUp);
        setPageSlide(false);
        copy.remove();
        if (departure?.copy === copy) departure = null;
        // Back in place for the next time this page is shown.
        page.style.visibility = "";
        page.style.transition = "";
        page.style.transform = "";
        leaving.current = false;
      }
      const giveUp = setTimeout(done, ARRIVAL_TIMEOUT_MS);
      departure = { copy, direction, offset, done };
      setPageSlide(true);

      if (overlaid) {
        window.dispatchEvent(
          new CustomEvent(OPEN_PRODUCT_EVENT, { detail: target.slug }),
        );
      } else {
        nav.push(`/product/${target.slug}`);
      }
    }

    function visible() {
      return page.getClientRects().length > 0;
    }
    function onStep(event: Event) {
      if (!visible()) return;
      step((event as CustomEvent<1 | -1>).detail);
    }
    window.addEventListener(PRODUCT_STEP_EVENT, onStep);

    // From md up the pager stands down, so the sideways gestures are read here.
    const phone = window.matchMedia(PHONE);
    function takesGestures(target: EventTarget | null) {
      return (
        !phone.matches &&
        visible() &&
        !document.querySelector('[role="dialog"]') &&
        !(
          target instanceof Element && target.closest("input, textarea, select")
        )
      );
    }

    function onWheel(event: WheelEvent) {
      if (!takesGestures(event.target) || event.ctrlKey) return;
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      // Otherwise the browser reads the same swipe as BACK or FORWARD.
      event.preventDefault();
      if (event.timeStamp - trackpad.at > TRACKPAD_QUIET_MS) {
        trackpad.across = 0;
        trackpad.spent = false;
      }
      trackpad.at = event.timeStamp;
      if (trackpad.spent) return;
      trackpad.across += event.deltaX;
      if (Math.abs(trackpad.across) < TRACKPAD_COMMIT_PX) return;
      trackpad.spent = true;
      step(trackpad.across > 0 ? 1 : -1);
    }

    let touch: { x: number; y: number } | null = null;
    function onTouchStart(event: TouchEvent) {
      touch =
        takesGestures(event.target) && event.touches.length === 1
          ? { x: event.touches[0].clientX, y: event.touches[0].clientY }
          : null;
    }
    function onTouchEnd(event: TouchEvent) {
      if (!touch) return;
      const across = event.changedTouches[0].clientX - touch.x;
      const along = event.changedTouches[0].clientY - touch.y;
      touch = null;
      if (Math.abs(across) < COMMIT_PX || Math.abs(across) <= Math.abs(along)) {
        return;
      }
      step(across < 0 ? 1 : -1);
    }
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });

    const stop = createFeedPager(track.current, {
      side: {
        drag(dx) {
          if (leaving.current) return;
          // Past the first or last product the page pulls back on the finger.
          const x = neighbor(dx < 0 ? 1 : -1) ? dx : dx * RUBBER;
          page.style.transition = "none";
          page.style.transform = `translate3d(${x}px, 0, 0)`;
        },
        release(dx) {
          if (leaving.current) return;
          const direction = dx < 0 ? 1 : -1;
          if (Math.abs(dx) >= COMMIT_PX && neighbor(direction)) {
            step(direction, dx);
          } else {
            rest();
          }
        },
      },
    });
    return () => {
      stop();
      window.removeEventListener(PRODUCT_STEP_EVENT, onStep);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, []);

  return (
    <main
      ref={frame}
      data-product-feed
      className="bg-ink max-md:fixed max-md:inset-0 max-md:overflow-hidden"
    >
      <div ref={track}>{children}</div>
    </main>
  );
}
