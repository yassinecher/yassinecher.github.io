import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Numeral } from "../design-system/Numeral.jsx";
import { Segmented } from "../design-system/Segmented.jsx";
import { t } from "../i18n/language.js";
import { inWords, inside, withVersion } from "../lib/words.js";
import { KINDS, isHollow, madeBy, stopsOf } from "./graph.js";
import { Key } from "./Key.jsx";
import { LINES } from "./lines.js";
import { PartObject } from "./PartObject.jsx";
import { NOTES, Plan } from "./Plan.jsx";
import { MadeWith } from "./Strip.jsx";
import { calm } from "./useViewer.js";

// The drawing on a phone. A plan is three or four screens wide there, and words under it would cut
// the screen in two. So the same facts stand in one column: the layers from top to bottom, every part
// by its name, and a part opens in its place. The plan is still there, to slide.

const useBeforeItShows = typeof window === "undefined" ? useEffect : useLayoutEffect;
/** A finger chooses, it does not point: without this the part would keep a ring around it. */
const noRing = { onMouseDown: (e) => e.preventDefault() };

const listed = (names) => (names.length < 2 ? names.join("") : t("{some} and {last}", { some: names.slice(0, -1).join(", "), last: names.at(-1) }));

/** Who a part talks to. Each one leads to that part. */
const Talks = ({ title, empty, lines, end, index, onOpen }) => (
  <div>
    <h5 className="strip-title">{title}</h5>
    {lines.length === 0 && <p className="strip-quiet">{empty}</p>}
    <ul className="near">
      {lines.map((line) => {
        const part = index.part(line[end]);
        return (
          <li key={line.id}>
            <button type="button" {...noRing} onClick={() => onOpen(part.id)}>
              <PartObject part={part} />
              <span>
                <b><Numeral n={part.n} tone="chalk" /> {part.called}</b>
                <span className="strip-quiet">{t("{what}: {says}", { what: t(LINES[line.type].name), says: inside(line.label) })}</span>
                {line.statusNote && <span className="near-doubt">{line.statusNote}</span>}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  </div>
);

const Row = ({ part, viewer, sources, open, onToggle, onOpen, trail, onBack }) => {
  const { index } = viewer;
  const technologies = part.technologies.filter((one) => one.label.toLowerCase() !== part.name.toLowerCase()).slice(0, 2).map(withVersion).join(", ");
  return (
    <li className="row" id={`part-${part.id}`} data-open={open || undefined} data-hollow={isHollow(part) || undefined}>
      <h4>
        <button type="button" className="row-head" aria-expanded={open} {...noRing} onClick={() => onToggle(part.id)}>
          <PartObject part={part} borrowed />
          <span className="row-words">
            <span className="row-name"><Numeral n={part.n} tone="row" /> {part.name}</span>
            <span className="row-made">{technologies || t(KINDS[part.kind])}</span>
            {NOTES[part.status] && <span className="row-note">{t(NOTES[part.status])}</span>}
            {index.team && part.by && <span className="row-made">{madeBy(part)}</span>}
          </span>
        </button>
      </h4>
      {open && (
        <div className="row-body">
          {trail && <button type="button" className="link" {...noRing} onClick={onBack}>{t("Back to {place}", { place: trail.name })}</button>}
          <div>
            <p className="strip-quiet">
              {[t(KINDS[part.kind]), part.port && t("port {n}", { n: part.port }), part.outside && part.kind !== "external" && t("run by another company")].filter(Boolean).join(", ")}
            </p>
            <p className="strip-says">{part.does}</p>
            {part.why && <p className="strip-why">{part.why}</p>}
            {part.statusNote && <p className="strip-doubt">{part.statusNote}</p>}
          </div>
          <Talks title={t("Receives from")} empty={part.kind === "web" || part.kind === "mobile" ? t("The person using it.") : t("Nothing in this drawing.")} lines={index.into(part.id)} end="from" index={index} onOpen={onOpen} />
          <Talks title={t("Sends to")} empty={t("Nothing. It answers whoever asks.")} lines={index.outOf(part.id)} end="to" index={index} onOpen={onOpen} />
          <MadeWith part={part} viewer={viewer} sources={sources} />
          <button type="button" className="button button-line" {...noRing} onClick={() => onToggle(part.id)}>{t("Close {part}", { part: part.called })}</button>
        </div>
      )}
    </li>
  );
};

/** From one layer down to the next, when something is sent that way. */
const Down = () => (
  <svg className="down" viewBox="0 0 14 34" width="14" height="34" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M7 0v31M1.5 25 7 31.5 12.5 25" />
  </svg>
);

const Parts = ({ viewer, sources, opened, ...row }) => {
  const { index, architecture, technology, pick, pickMine, clear } = viewer;
  const mine = pick?.kind === "mine";
  // (Docker, for example, holds the parts: none of them is made with it)
  const made = (p) => p.technologies.some((one) => one.id === technology);
  const wanted = technology && index.parts.some(made) ? made : mine ? (p) => p.by === "me" || p.by === "both" : null;
  const shown = wanted ? index.parts.filter(wanted) : index.parts;
  const layers = index.zones.map((zone) => ({ ...zone, parts: shown.filter((p) => p.zone === zone.id) })).filter((layer) => layer.parts.length);
  const goesDown = (a, b) => index.lines.some((l) => index.part(l.from).zone === a.id && index.part(l.to).zone === b.id);
  const name = wanted === made && shown[0].technologies.find((one) => one.id === technology).name;
  return (
    <>
      {wanted ? (
        <div className="column-says">
          <p className="strip-says">
            {mine
              ? shown.length === 1
                ? t("This was made by a team. Here is the part I made, alone or with others.")
                : t("This was made by a team. Here are the {n} parts I made, alone or with others.", { n: shown.length })
              : shown.length === 1
                ? t("One part is made with {name}.", { name })
                : t("{n} parts are made with {name}.", { n: inWords(shown.length), name })}
          </p>
          <button type="button" className="link" {...noRing} onClick={clear}>{t("Show everything")}</button>
        </div>
      ) : (
        <div className="column-says">
          <p className="strip-says">{architecture.summary}</p>
          <p className="strip-quiet">{t("Touch a part to see what it does and who it talks to.")}</p>
          {index.team && <button type="button" className="link" {...noRing} onClick={pickMine}>{t("Show only my parts")}</button>}
        </div>
      )}
      {layers.map((layer, i) => (
        <section key={layer.id} className="layer">
          {i > 0 && !wanted && (goesDown(layers[i - 1], layer) ? <Down /> : <span className="down" />)}
          <h3 className="layer-title">
            {layer.label} <span className="strip-quiet">{layer.parts.length === 1 ? t("1 part") : t("{n} parts", { n: layer.parts.length })}</span>
          </h3>
          <ul>
            {layer.parts.map((part) => (
              <Row key={part.id} part={part} viewer={viewer} sources={sources} open={opened === part.id} {...row} />
            ))}
          </ul>
        </section>
      ))}
    </>
  );
};

const End = ({ part, onOpen }) => (
  <button type="button" className="route-end" {...noRing} onClick={() => onOpen(part.id)}>
    <PartObject part={part} />
    <span>{part.called}</span>
  </button>
);

const Step = ({ step, n, index, onOpen }) => {
  const stops = stopsOf(step, index).map(index.part);
  const between = [...new Set(stops.slice(1, -1).map((p) => p.called))];
  return (
    <li className="moment" id={`step-${n}`}>
      <span className="moment-number">{n}</span>
      <div>
        {step.who && <p className="moment-who">{step.who}</p>}
        <p className="moment-text">{step.text}</p>
        <div className="route">
          <End part={stops[0]} onOpen={onOpen} />
          {stops.length > 1 ? (
            <span className="route-to">
              <span className="strip-quiet">{step.back ? t("answers") : t("to")}</span>
              <End part={stops.at(-1)} onOpen={onOpen} />
            </span>
          ) : (
            <span className="strip-quiet">{t("works on its own")}</span>
          )}
        </div>
        {between.length > 0 && <p className="strip-quiet">{t("Through {parts}.", { parts: listed(between) })}</p>}
      </div>
    </li>
  );
};

const Requests = ({ viewer, onToggle, onOpen }) => {
  const { index, flow } = viewer;
  return (
    <>
      <div className="column-says">
        <p className="strip-says">{t("Choose a story and read it from top to bottom: who asks, who works, who answers.")}</p>
      </div>
      <ul className="stories">
        {index.flows.map((f) => {
          const open = flow?.id === f.id;
          return (
            <li key={f.id} className="row" id={`story-${f.id}`} data-open={open || undefined}>
              <h3>
                <button type="button" className="row-head" aria-expanded={open} {...noRing} onClick={() => onToggle(f.id)}>
                  <span className="row-words">
                    <span className="row-name">{f.title}</span>
                    <span className="row-made">{f.steps.length === 1 ? t("1 step") : t("{n} steps", { n: f.steps.length })}</span>
                  </span>
                </button>
              </h3>
              {open && (
                <div className="row-body">
                  <ol className="moments">
                    {f.steps.map((step, i) => (
                      <Step key={i} step={step} n={i + 1} index={index} onOpen={(id) => onOpen(id, i + 1)} />
                    ))}
                  </ol>
                  <button type="button" className="button button-line" {...noRing} onClick={() => onToggle(f.id)}>{t("Close this story")}</button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
};

export const Column = ({ viewer, project }) => {
  const { index, pick, flow, open, follow, clear, playing, pause, asked } = viewer;
  const [tab, setTab] = useState("parts");
  const [trail, setTrail] = useState(null); // where the open part was called from
  const [, answer] = useState(0);
  const box = useRef(null);
  const next = useRef(null); // after the change: { id, top } stays where it was, { id } comes to the top (with the keyboard, if it was there)
  const opened = pick?.kind === "part" ? pick.id : null;

  // What opens or closes above must not carry away what you have just touched
  useBeforeItShows(() => {
    const { id, top, keyboard } = next.current ?? {};
    next.current = null;
    const element = id && box.current.querySelector(`#${CSS.escape(id)}`);
    if (!element) return;
    if (keyboard) element.querySelector("button")?.focus({ preventScroll: true });
    if (top !== undefined) window.scrollBy({ top: element.getBoundingClientRect().top - top, behavior: "instant" });
    const bar = box.current.firstChild.offsetHeight;
    // (a card closed from its end has its name above the screen)
    if (top === undefined || element.getBoundingClientRect().top < bar) element.scrollIntoView({ behavior: calm() ? "instant" : "smooth", block: "start" });
  });
  const stay = (id) => {
    const { top } = box.current.querySelector(`#${CSS.escape(id)}`).getBoundingClientRect();
    next.current = { id, top };
  };

  // Everything is on the page here: nothing has to be played
  useEffect(() => {
    if (playing) pause();
  }, [playing]);
  // A sentence of the text asked for a part, a story, a technology
  useEffect(() => {
    if (!asked) return;
    setTrail(null);
    setTab(flow ? "requests" : "parts");
    answer(asked); // draws again even if it was all there already: then it scrolls
    next.current = flow ? { id: `story-${flow.id}` } : opened ? { id: `part-${opened}` } : null;
  }, [asked]);

  const openPart = (id, from) => {
    next.current = { id: `part-${id}`, keyboard: box.current.contains(document.activeElement) };
    setTrail(from);
    setTab("parts");
    open(id);
  };
  const togglePart = (id) => {
    stay(`part-${id}`);
    setTrail(null);
    opened === id ? clear() : open(id);
  };
  const toggleStory = (id) => {
    stay(`story-${id}`);
    flow?.id === id ? clear() : follow(id);
  };
  const back = () => {
    const { part, story, step } = trail;
    setTrail(null);
    if (part) return openPart(part, null);
    if (!story) return setTab("plan");
    next.current = { id: `step-${step}` };
    setTab("requests");
    follow(story);
  };
  const choose = (id) => {
    // Each view begins at its beginning, however far down the last one was
    if (box.current.getBoundingClientRect().top < 0) box.current.scrollIntoView({ behavior: "instant", block: "start" });
    setTrail(null);
    setTab(id);
  };

  const tabs = [
    { id: "parts", label: t("Parts") },
    ...(index.flows.length ? [{ id: "requests", label: t("Step by step") }] : []),
    { id: "plan", label: t("Plan") },
  ];
  return (
    <div ref={box} className="column">
      <div className="column-bar">
        <Segmented label={t("How to look at it")} options={tabs} value={tab} onChange={choose} />
      </div>
      {tab === "parts" && (
        <Parts viewer={viewer} sources={project.sources} opened={opened} onToggle={togglePart} trail={trail} onBack={back} onOpen={(id) => openPart(id, { part: opened, name: index.part(opened).called })} />
      )}
      {tab === "requests" && <Requests viewer={viewer} onToggle={toggleStory} onOpen={(id, step) => openPart(id, { story: flow.id, step, name: t("step {n}", { n: step }) })} />}
      {tab === "plan" && (
        <>
          <Plan viewer={{ ...viewer, lit: null, flow: null, pick: null, pickPart: (id) => openPart(id, { name: t("the plan") }), pickLine: () => {} }} title={project.title} hint={t("Slide it sideways. Touch a part to read about it.")} />
          <Key viewer={viewer} />
        </>
      )}
    </div>
  );
};
