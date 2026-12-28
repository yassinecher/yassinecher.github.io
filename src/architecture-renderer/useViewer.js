import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { highlight, indexArchitecture } from "./graph.js";

// One state for the whole page: the drawing, the key, the strip under it, the title block above it
// and the numbers in the text all look at the same selection.

const ViewerContext = createContext(null);
export const ViewerProvider = ViewerContext.Provider;
export const useViewerContext = () => useContext(ViewerContext);

export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Long enough to read the step before the next one starts. */
const readingTime = (text) => Math.max(2600, 900 + text.length * 48);

export function useViewer(architecture, drawing, { technology: firstTechnology = null } = {}) {
  const index = useMemo(() => (architecture ? indexArchitecture(architecture, drawing) : null), [architecture, drawing]);
  const [view, setView] = useState("plan");
  const [pick, setPickState] = useState(null);
  const [technology, setTechnologyState] = useState(firstTechnology);
  const [following, setFollowing] = useState(null); // { id, step }
  const [playing, setPlaying] = useState(false);
  const [discovery, setDiscovery] = useState(false);
  const [at, setAt] = useState(null); // the part the keyboard is on
  const [muted, setMuted] = useState(() => new Set()); // kinds of line switched off in the key
  const sheetRef = useRef(null);
  const [asked, setAsked] = useState(0); // how many times the text has asked to see something
  const coming = useRef(false); // the sheet is on its way into view

  const flow = following ? index.flows.find((f) => f.id === following.id) : null;
  const step = following?.step ?? 0;

  const pickPart = useCallback((id) => {
    setFollowing(null);
    setPlaying(false);
    setTechnologyState(null);
    setPickState((now) => (id && !(now?.kind === "part" && now.id === id) ? { kind: "part", id } : null));
  }, []);
  /** The same, for a link: asked twice, it stays open. */
  const open = useCallback((id) => {
    setFollowing(null);
    setPlaying(false);
    setTechnologyState(null);
    setPickState({ kind: "part", id });
  }, []);
  const pickLine = useCallback((id) => {
    setFollowing(null);
    setPlaying(false);
    setTechnologyState(null);
    setPickState((now) => (id && !(now?.kind === "line" && now.id === id) ? { kind: "line", id } : null));
  }, []);
  const pickMine = useCallback(() => {
    setFollowing(null);
    setPlaying(false);
    setTechnologyState(null);
    setPickState((now) => (now?.kind === "mine" ? null : { kind: "mine" }));
  }, []);
  const setTechnology = useCallback((id) => {
    setFollowing(null);
    setPlaying(false);
    setPickState(null);
    setTechnologyState((now) => (now === id ? null : id));
  }, []);
  const follow = useCallback((id) => {
    setPickState(null);
    setTechnologyState(null);
    setFollowing(id ? { id, step: 0 } : null);
    setPlaying(!!id && !calm());
  }, []);
  const goTo = useCallback((next) => {
    setPlaying(false);
    setFollowing((now) => now && { ...now, step: next });
  }, []);
  const clear = useCallback(() => {
    setFollowing(null);
    setPlaying(false);
    setPickState(null);
    setTechnologyState(null);
  }, []);
  const play = useCallback(() => {
    setFollowing((now) => {
      if (!now) return now;
      const last = index.flows.find((f) => f.id === now.id).steps.length - 1;
      return now.step === last ? { ...now, step: 0 } : now;
    });
    setPlaying(true);
  }, [index]);
  const pause = useCallback(() => setPlaying(false), []);

  // Playing: each step stays as long as it takes to read it, and the last one stays
  useEffect(() => {
    if (!playing || !flow) return;
    if (step >= flow.steps.length - 1) {
      setPlaying(false);
      return;
    }
    const id = setTimeout(() => setFollowing((now) => now && { ...now, step: now.step + 1 }), readingTime(flow.steps[step].text));
    return () => clearTimeout(id);
  }, [playing, flow, step]);

  const lit = useMemo(() => (index ? highlight(index, { flow, step, pick, technology }) : null), [index, flow, step, pick, technology]);
  const shows = useCallback((type) => (type === "discovery" ? discovery : !muted.has(type)), [discovery, muted]);
  const toggleType = useCallback((type) => {
    if (type === "discovery") return setDiscovery((now) => !now);
    setMuted((now) => {
      const next = new Set(now);
      if (!next.delete(type)) next.add(type);
      return next;
    });
  }, []);

  /** Brings the sheet into view, for links that come from the text. */
  const show = useCallback(() => {
    coming.current = true;
    setAsked((times) => times + 1);
    window.addEventListener("scrollend", () => (coming.current = false), { once: true });
    sheetRef.current?.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "start" });
  }, []);

  return {
    architecture, drawing, index, view, setView, pick, pickPart, open, asked, pickLine, pickMine, technology, setTechnology,
    flow, step, follow, goTo, playing, play, pause, clear, lit, shows, toggleType, sheetRef, show, coming, at, setAt,
  };
}
