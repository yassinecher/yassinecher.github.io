import { useEffect, useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { inLanguage } from "../i18n/language";

// Where a page opens: at its top, or at the part its address names. Going back returns you to the
// place you left. The page somebody arrives on is left alone: its text was in the file, and they may
// have read on by the time the application takes over (main.jsx).

const places = new Map(); // how far down you were, at each step of the history
let now = null; // the step on the screen
let returned = false;

const useBeforeItShows = typeof window === "undefined" ? useEffect : useLayoutEffect;
const top = () => window.scrollTo({ top: 0, behavior: "instant" });
/** Long texts are laid out as you get near them (pages.css). To go to a place in one, all of it is.
 *  (index.html does the same for an address that names a place, until the application is here.) */
const inWhole = (go) => {
  const root = document.documentElement;
  root.dataset.whole = "";
  go?.();
  requestAnimationFrame(() => requestAnimationFrame(() => delete root.dataset.whole));
};

/** For a page. `part`: what makes it another one (the project, the branch). */
export const usePlace = (part) => {
  const { key, pathname, search, hash } = useLocation();
  const step = [key, pathname, search, hash].join(" ");
  const back = useNavigationType() === "POP";
  useBeforeItShows(() => {
    if (now === step) return; // (React does this twice in development)
    const arriving = now === null;
    now = step;
    returned = !arriving && back && places.has(step);
    if (returned) inWhole(() => window.scrollTo({ top: places.get(step), behavior: "instant" }));
    else if (arriving) hash && inWhole();
    else if (!hash) top();
  }, [part]);
  useBeforeItShows(() => {
    // Once another page has been asked for, the address is not this one any more
    const keep = () => window.location.pathname === inLanguage(pathname) && places.set(step, window.scrollY);
    keep();
    window.addEventListener("scroll", keep, { passive: true });
    return () => window.removeEventListener("scroll", keep);
  }, [step]);
};

/** Goes to the part of the page that the address names, unless the browser did, or you came back. */
export const goTo = (element) => {
  const stay = returned || !element || element.matches(":target");
  returned = false;
  if (!stay) requestAnimationFrame(() => inWhole(() => element.scrollIntoView({ behavior: "instant", block: "start" })));
};
