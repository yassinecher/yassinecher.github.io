import { useEffect, useRef } from "react";
import { Evidence } from "../design-system/Evidence.jsx";
import { Numeral } from "../design-system/Numeral.jsx";
import { digits, msg, rich, t } from "../i18n/language.js";
import { inWords, withVersion } from "../lib/words.js";
import { KINDS, madeBy, stopsOf } from "./graph.js";
import { LINES } from "./lines.js";
import { LineSample } from "./LineSample.jsx";
import { PartObject } from "./PartObject.jsx";
import { SourceList } from "./SourceLink.jsx";

// The strip under the drawing: the one place where a selection is explained. A part, a line, a step
// of a request, a technology, my share of a team's work; or, when nothing is selected, how to use
// the drawing.

const PartButton = ({ part, onPick, current }) => (
  <button type="button" className="part-button" onClick={() => onPick(part.id)} aria-current={current || undefined}>
    <Numeral n={part.n} tone={current ? "mark" : "chalk"} />
    {part.called}
  </button>
);

const Talks = ({ title, empty, lines, end, viewer }) => {
  const { index, pickPart, pickLine } = viewer;
  return (
    <div>
      <h3 className="strip-title">{title}</h3>
      {lines.length === 0 && <p className="strip-quiet">{empty}</p>}
      <ul className="talks">
        {lines.map((line) => (
          <li key={line.id}>
            <button type="button" className="talk-line" onClick={() => pickLine(line.id)} aria-label={t("About this connection: {kind}", { kind: t(LINES[line.type].name) })} title={t(LINES[line.type].name)}>
              <LineSample type={line.type} doubt={isDoubt(line)} />
            </button>
            <span>
              <PartButton part={index.part(line[end])} onPick={pickPart} />
              <span className="strip-quiet talk-label">{line.label}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

const isDoubt = ({ status }) => status === "planned" || status === "unknown";

// `items` is said by the part itself: what it counts changes from one project to the next
const SIZES = {
  endpoints: [msg("REST endpoint"), msg("REST endpoints")],
  entities: [msg("entity"), msg("entities")],
  tables: [msg("table"), msg("tables")],
  tests: [msg("test"), msg("tests")],
  files: [msg("source file"), msg("source files")],
  lines: [msg("line of code"), msg("lines of code")],
};
/** "159 REST endpoints", or "14 routes" where the project calls them so. */
const sizeOf = (key, value, height) => `${digits(value)} ${value > 1 && height?.of === key ? height.label : t(SIZES[key][value > 1 ? 1 : 0])}`;

/** What a part is made of, and where that was read. */
export const MadeWith = ({ part, viewer, sources }) => {
  const sizes = Object.entries(part.size ?? {}).filter(([key, value]) => value && key in SIZES);
  return (
    <div>
      <h3 className="strip-title">{t("Made with")}</h3>
      <p>{part.technologies.length ? part.technologies.map(withVersion).join(", ") : t("Not known. It belongs to another company.")}</p>
      {part.holds?.length > 0 && <p className="strip-quiet">{t("Holds {things}.", { things: part.holds.join(", ") })}</p>}
      {sizes.length > 0 && <p className="strip-quiet">{t("{sizes}, counted in the code.", { sizes: sizes.map(([key, value]) => sizeOf(key, value, viewer.architecture.height)).join(", ") })}</p>}
      {part.by && <p className="strip-quiet">{madeBy(part)}.</p>}
      <h3 className="strip-title strip-gap">{t("Proof")}</h3>
      <p><Evidence status={part.status} /></p>
      <SourceList references={part.evidence ?? []} sources={sources} />
    </div>
  );
};

const PartStrip = ({ part, viewer, sources }) => {
  const { index } = viewer;
  return (
    <div className="strip-grid">
      <div>
        <div className="strip-part">
          <PartObject part={part} />
          <div>
            <h3 className="strip-name">
              <Numeral n={part.n} tone="mark" />
              {part.called}
            </h3>
            <p className="strip-quiet">
              {[t(KINDS[part.kind]), part.port && t("port {n}", { n: part.port }), part.outside && part.kind !== "external" && t("run by another company")].filter(Boolean).join(", ")}
            </p>
          </div>
        </div>
        <p className="strip-says">{part.does}</p>
        {part.why && <p className="strip-why">{part.why}</p>}
        {part.statusNote && <p className="strip-doubt">{part.statusNote}</p>}
      </div>
      <Talks title={t("Receives from")} empty={part.kind === "web" || part.kind === "mobile" ? t("The person using it.") : t("Nothing in this drawing.")} lines={index.into(part.id)} end="from" viewer={viewer} />
      <Talks title={t("Sends to")} empty={t("Nothing. It answers whoever asks.")} lines={index.outOf(part.id)} end="to" viewer={viewer} />
      <MadeWith part={part} viewer={viewer} sources={sources} />
    </div>
  );
};

const LineStrip = ({ line, viewer, sources }) => {
  const { index, pickPart } = viewer;
  const { name, says } = LINES[line.type];
  return (
    <div className="strip-grid">
      <div>
        <h3 className="strip-name line-title">
          <PartButton part={index.part(line.from)} onPick={pickPart} />
          <LineSample type={line.type} width={64} doubt={isDoubt(line)} />
          <PartButton part={index.part(line.to)} onPick={pickPart} />
        </h3>
        <p className="strip-says">{line.label}</p>
      </div>
      <div>
        <h3 className="strip-title">{t(name)}</h3>
        <p>{t(says)}.</p>
      </div>
      <div>
        <h3 className="strip-title">{t("Proof")}</h3>
        <p><Evidence status={line.status ?? "verified"} /></p>
        {line.statusNote && <p className="strip-doubt">{line.statusNote}</p>}
        <SourceList references={(line.evidence?.length ? line.evidence : index.part(line.from).evidence ?? []).slice(0, 2)} sources={sources} />
      </div>
    </div>
  );
};

const FlowStrip = ({ viewer }) => {
  const { flow, step, goTo, playing, play, pause, clear, index } = viewer;
  const list = useRef(null);
  const last = flow.steps.length - 1;
  const current = flow.steps[step];
  const stops = stopsOf(current, index);
  // Keep the current step in sight in the list, without moving the page
  useEffect(() => {
    const box = list.current;
    const row = box?.children[step];
    if (!row) return;
    const top = row.offsetTop - box.offsetTop;
    if (top < box.scrollTop || top + row.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = top - box.clientHeight / 3;
  }, [step]);
  const onKeyDown = (e) => {
    if (e.key === "ArrowRight" && step < last) goTo(step + 1);
    if (e.key === "ArrowLeft" && step > 0) goTo(step - 1);
    if (e.key === "Escape") clear();
  };
  return (
    <div className="strip-flow" onKeyDown={onKeyDown}>
      <div>
        <h3 className="strip-name">{flow.title}</h3>
        <p className="strip-quiet">
          {t("Step {n} of {all}", { n: step + 1, all: flow.steps.length })}
          {current.who ? `. ${current.who}` : ""}
        </p>
        <p className="strip-step" aria-live="polite">{current.text}</p>
        <p className="strip-route">
          {stops.map((id, i) => (
            <span key={`${id}-${i}`}>
              {i > 0 && <span className="strip-quiet"> {current.back ? t("answers") : t("to")} </span>}
              <Numeral n={index.part(id).n} tone={i === stops.length - 1 ? "mark" : "chalk"} />
              {index.part(id).called}
            </span>
          ))}
          {current.at && <span className="strip-quiet"> {t("works on its own")}</span>}
        </p>
        <div className="strip-controls">
          <button type="button" className="button" onClick={playing ? pause : play}>
            {playing ? t("Pause") : step === last ? t("Play again") : t("Play")}
          </button>
          <button type="button" className="button button-line" onClick={() => goTo(step - 1)} disabled={step === 0}>{t("Back")}</button>
          <button type="button" className="button button-line" onClick={() => goTo(step + 1)} disabled={step === last}>{t("Next step")}</button>
          <button type="button" className="link" onClick={clear}>{t("Stop following")}</button>
        </div>
      </div>
      <ol className="steps" ref={list} aria-label={t("All the steps")}>
        {flow.steps.map((s, i) => (
          <li key={i} data-now={i === step || undefined} data-done={i < step || undefined}>
            <button type="button" onClick={() => goTo(i)} aria-current={i === step ? "step" : undefined}>
              <span className="step-number">{i + 1}</span>
              <span>{s.text}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
};

/** The parts that stand out: with what each one does if they are few, or the drawing would be covered. */
const Standing = ({ parts, onPick, named = parts.length > 4 }) => (
  <ul className={named ? "part-names" : "part-list"}>
    {parts.map((p) => (
      <li key={p.id}>
        <PartButton part={p} onPick={onPick} />
        {!named && <span className="strip-quiet talk-label">{p.does}</span>}
      </li>
    ))}
  </ul>
);

const TechnologyStrip = ({ viewer }) => {
  const { index, technology, pickPart, clear } = viewer;
  const parts = index.parts.filter((p) => p.technologies.some((one) => one.id === technology));
  const name = parts[0]?.technologies.find((one) => one.id === technology).name;
  if (!parts.length) return <Start viewer={viewer} />;
  return (
    <div className="strip-grid strip-two">
      <div>
        <h3 className="strip-name">{name}</h3>
        <p className="strip-says">{parts.length === 1 ? t("One part of this system is made with it.") : t("{n} parts of this system are made with it.", { n: parts.length })}</p>
        <button type="button" className="link strip-all" onClick={clear}>{t("Show everything")}</button>
      </div>
      <Standing parts={parts} onPick={pickPart} />
    </div>
  );
};

const MineStrip = ({ viewer }) => {
  const { index, pickPart, clear } = viewer;
  const mine = index.parts.filter((p) => p.by === "me" && !p.outside);
  const others = [
    [t("Shared with my teammates:"), index.parts.filter((p) => p.by === "both" && !p.outside)],
    [t("Other companies' services that I connected:"), index.parts.filter((p) => p.by === "me" && p.outside)],
  ].filter(([, parts]) => parts.length);
  return (
    <div className="strip-grid strip-two">
      <div>
        <h3 className="strip-name">{t("My parts")}</h3>
        <p className="strip-says">
          {mine.length === 1 ? t("This was made by a team. One of its parts is my work.") : t("This was made by a team. {n} of its parts are my work.", { n: inWords(mine.length) })}
        </p>
        <button type="button" className="link strip-all" onClick={clear}>{t("Show everything")}</button>
      </div>
      <div>
        <Standing named parts={mine} onPick={pickPart} />
        {others.map(([title, parts]) => (
          <div key={title}>
            <p className="strip-quiet strip-gap">{title}</p>
            <Standing named parts={parts} onPick={pickPart} />
          </div>
        ))}
      </div>
    </div>
  );
};

const Start = ({ viewer }) => {
  const { architecture, index, pickPart } = viewer;
  const own = index.parts.filter((p) => !p.outside && p.status !== "unknown" && p.status !== "planned");
  const first = own.find((p) => p.kind === "gateway") ?? own.find((p) => ["service", "server", "ai"].includes(p.kind)) ?? own.find((p) => p.kind === "module") ?? own[0] ?? index.parts[0];
  return (
    <div className="strip-grid strip-two">
      <p className="strip-says">{architecture.summary}</p>
      <p>
        {rich("Choose a part to see what it does, what it receives and sends, and where that is in the code. Start with {part}, for example. Two lines that cross without a dot are not connected.", {
          part: <PartButton key="part" part={first} onPick={pickPart} />,
        })}
      </p>
    </div>
  );
};

export const Strip = ({ viewer, sources }) => {
  const { flow, pick, technology, index, clear } = viewer;
  return (
    <div className="strip-inside" onKeyDown={(e) => e.key === "Escape" && clear()}>
      {(pick?.kind === "part" || pick?.kind === "line") && !flow && <button type="button" className="link strip-close" onClick={clear}>{t("Close")}</button>}
      {flow ? (
        <FlowStrip viewer={viewer} />
      ) : pick?.kind === "part" ? (
        <PartStrip key={pick.id} part={index.part(pick.id)} viewer={viewer} sources={sources} />
      ) : pick?.kind === "line" ? (
        <LineStrip key={pick.id} line={index.line(pick.id)} viewer={viewer} sources={sources} />
      ) : pick?.kind === "mine" ? (
        <MineStrip viewer={viewer} />
      ) : technology ? (
        <TechnologyStrip viewer={viewer} />
      ) : (
        <Start viewer={viewer} />
      )}
    </div>
  );
};
