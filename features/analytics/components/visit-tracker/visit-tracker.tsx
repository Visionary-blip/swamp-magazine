"use client";

import { useEffect } from "react";

import { isCountedPath, MAX_VISIT_SECONDS, type Visit } from "../../lib/visit";

const SITTING_KEY = "swamp-sitting";

function sittingId(): string {
  try {
    const kept = window.sessionStorage.getItem(SITTING_KEY);
    if (kept) return kept;
    const made = crypto.randomUUID();
    window.sessionStorage.setItem(SITTING_KEY, made);
    return made;
  } catch {
    return crypto.randomUUID();
  }
}

// On a phone a product opens over the landing without changing the address, so
// the page being looked at is read off the screen.
function currentPath(): string {
  if (document.body.hasAttribute("data-product-open")) {
    const slug = document.querySelector<HTMLElement>(
      "[data-product]:not([hidden])",
    )?.dataset.product;
    if (slug) return `/product/${slug}`;
  }
  return window.location.pathname;
}

/** Counts the seconds each page is actually on screen and reports them. */
export function VisitTracker() {
  useEffect(() => {
    // Testing on this machine must not end up in the real figures.
    if (["localhost", "127.0.0.1"].includes(window.location.hostname)) return;

    const sitting = sittingId();
    let path = currentPath();
    let id = crypto.randomUUID();
    let seconds = 0;
    let sent = 0;

    function send() {
      if (seconds === sent || !isCountedPath(path)) return;
      sent = seconds;
      const visit: Visit = { id, sittingId: sitting, path, seconds };
      navigator.sendBeacon("/api/visit", JSON.stringify(visit));
    }

    const tick = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      const now = currentPath();
      if (now !== path) {
        send();
        path = now;
        id = crypto.randomUUID();
        seconds = 0;
        sent = 0;
      }
      seconds = Math.min(seconds + 1, MAX_VISIT_SECONDS);
    }, 1000);

    function onHide() {
      if (document.visibilityState === "hidden") send();
    }
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", send);
    return () => {
      clearInterval(tick);
      send();
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", send);
    };
  }, []);

  return null;
}
