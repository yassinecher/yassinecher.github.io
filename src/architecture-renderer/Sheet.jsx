import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { Segmented } from "../design-system/Segmented.jsx";
import { t } from "../i18n/language.js";
import { useMedia } from "../lib/useMedia.js";
import { Column } from "./Column.jsx";
import { Key } from "./Key.jsx";
import { PartsList } from "./PartsList.jsx";
import { Plan } from "./Plan.jsx";
import { Strip } from "./Strip.jsx";
import { calm } from "./useViewer.js";

// The drawing of a project and everything to read it with. Plan, model and list are three views of
// the same data and share one selection. A phone has one column instead (Column.jsx).

const Model = lazy(() => import("./Model.jsx").then((m) => ({ default: m.Model })));

const CHOICE = "drawing-view"; // the view the visitor chose, kept from one project to the next
const recall = () => {
  try {
    return sessionStorage.getItem(CHOICE);
  } catch {
    return null;
  }
};
const remember = (view) => {
  try {
    sessionStorage.setItem(CHOICE, view);
  } catch {}
};

/** `fast`: only if the computer draws it with its graphics card. */
const canDraw3D = (fast) => {
  try {
    const canvas = document.createElement("canvas");
    const options = { failIfMajorPerformanceCaveat: fast };
    const gl = canvas.getContext("webgl2", options) || canvas.getContext("webgl", options);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
};

/** A phone, upright or on its side. The same as in column.css. */
const PHONE = "screen and (max-width: 47.9375rem), screen and (max-width: 64rem) and (max-height: 32rem)";

export const Sheet = ({ viewer, project, loadSolids }) => {
  // The build does not know who will read: it writes both, and column.css shows one of them
  const phone = useMedia(PHONE, null);
  return (
    <section ref={viewer.sheetRef} id="drawing" aria-label={t("The architecture")} className="sheet">
      {phone !== false && <Column viewer={viewer} project={project} />}
      {phone !== true && <Board viewer={viewer} project={project} loadSolids={loadSolids} />}
    </section>
  );
};

const Board = ({ viewer, project, loadSolids }) => {
  const { architecture, index, setView, flow, follow, pick, pickMine, clear, lit } = viewer;
  // (until the application runs, the choice is there on wide screens only: sheet.css)
  const [webgl, setWebgl] = useState(true);
  useEffect(() => setWebgl(canDraw3D(false)), []);
  const wide = useMedia("(min-width: 48rem)", true);
  // Without a measure the blocks would all be the same height, and the model would say nothing
  // that the plan does not. On a phone it would be too small to read.
  const offered = webgl && wide && !!architecture.height;
  const view = viewer.view === "model" && !offered ? "plan" : viewer.view;

  // The model comes and goes over the plan: `standing` while there is something of it to see
  const [standing, setStanding] = useState(false);
  const [covered, setCovered] = useState(false);
  const folding = standing && view === "plan";
  useEffect(() => {
    if (view === "model") setStanding(true);
    else if (view === "list" || calm()) leave();
  }, [view]);
  const leave = () => {
    setStanding(false);
    setCovered(false);
  };

  // On a computer that can, the model stands up by itself when the drawing comes into view, once,
  // unless the visitor has chosen otherwise or is already using the plan.
  const box = useRef(null);
  const busy = useRef(false);
  busy.current = !!lit || viewer.view !== "plan";
  useEffect(() => {
    const choice = recall();
    if (choice === "list") setView("list");
    if (choice === "list" || choice === "plan" || !offered || calm()) return;
    if (!window.matchMedia("(min-width: 64rem) and (hover: hover)").matches || navigator.connection?.saveData || !canDraw3D(true)) return;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRect.height < 0.7 * Math.min(entry.boundingClientRect.height, window.innerHeight)) return;
        seen.disconnect();
        if (!busy.current) setView("model");
      },
      { threshold: [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] }
    );
    seen.observe(box.current);
    return () => seen.disconnect();
  }, [offered]);

  const views = [
    { id: "plan", label: t("Plan") },
    ...(offered ? [{ id: "model", label: t("3D model") }] : []),
    { id: "list", label: t("Parts list") },
  ];
  const choose = (id) => {
    remember(id);
    setView(id);
  };
  return (
    <div className="board">
      <div className="sheet-wide">
        <div className="sheet-tools">
          <Segmented label={t("How to look at it")} options={views} value={view} onChange={choose} />
          {index.flows.length > 0 && (
            <div className="flow-picks" role="group" aria-label={t("Follow a request")}>
              <span className="strip-quiet">{t("Follow a request:")}</span>
              {index.flows.map((f) => (
                <button key={f.id} type="button" className="link flow-pick" aria-pressed={flow?.id === f.id} onClick={() => (flow?.id === f.id ? clear() : follow(f.id))}>
                  {f.title}
                </button>
              ))}
            </div>
          )}
          {index.team && (
            <button type="button" className="link flow-pick" aria-pressed={pick?.kind === "mine"} onClick={pickMine}>
              {t("Show my parts")}
            </button>
          )}
        </div>
        <div ref={box} className="views" data-covered={covered || undefined}>
          {view === "list" ? <PartsList viewer={viewer} title={project.title} /> : <Plan viewer={viewer} title={project.title} />}
          {standing && view !== "list" && (
            <Suspense fallback={null}>
              <Model viewer={viewer} loadSolids={loadSolids} folding={folding} onFolded={leave} onReady={() => setCovered(true)} />
            </Suspense>
          )}
        </div>
        {view !== "list" && <Key viewer={viewer} measured={view === "model"} />}
      </div>
      <div className={`strip ${lit ? "strip-open" : ""}`}>
        <div className="sheet-wide">
          <Strip viewer={viewer} sources={project.sources} />
        </div>
      </div>
    </div>
  );
};
