import { memo, useCallback, useEffect, useRef, useState } from "react";
import { describe, isHollow, pathOf } from "./graph.js";
import { fits, inLines, stretchFor } from "./labels.js";
import { LINES, lineColor } from "./lines.js";
import { standing, tileOf } from "./card.js";
import { card, curve } from "./shapes.js";
import { calm } from "./useViewer.js";
import { isLanguage } from "../data/technologies.js";
import { msg, t } from "../i18n/language.js";

// The plan: the drawing seen from above. One SVG, so it stays sharp at any size, prints, and can be
// read with a keyboard and a screen reader: one tab stop, then the arrow keys go from part to part.

const NAME = 13.5; // sizes as in sheet.css
const MADE = 12;
/** What a part says about itself when the code does not say it. */
export const NOTES = { planned: msg("installed, not used"), unknown: msg("not seen in the code"), stated: msg("from my CV") };

const Part = memo(({ part, object, state, says, tabIndex, onPick, onFocus, refTo }) => {
  const { box } = part;
  const tile = tileOf(box);
  const place = standing(box, object.box);
  const left = box.terminal ? 32 : 12;
  const room = (box.tall ? box.w : tile.x) - left - (box.tall ? 12 : 5);
  const names = inLines(part.name, room, NAME);
  const fitting = (text, size, weight) => ({ fontStretch: `${stretchFor(text, room, size, weight)}%` });
  // "nginx" made with "nginx" says it twice
  const others = part.technologies.filter((t) => t.label.toLowerCase() !== part.name.toLowerCase());
  const precise = others.filter((t) => !isLanguage(t.id));
  const made = (precise.length ? precise : others).map((t) => t.label);
  const pair = made.slice(0, 2).join(", ");
  const stack = fits(pair, room, MADE, "regular") ? pair : made[0];
  const words = names.length * 15 + (stack && !box.terminal ? 14 : 0);
  const top = box.tall ? 34 : (box.h - words) / 2 + 12 + (box.terminal ? 0 : 2);
  const doubt = part.status === "planned" || part.status === "unknown";
  const hollow = isHollow(part);
  // The same words as on the drawing first, so that they can be spoken to choose a part (and with
  // spaces between the pieces of text below, or a machine reads "1src/projectsMDX")
  const label = `${[part.n, names.join(" "), !box.terminal && stack, NOTES[part.status] && t(NOTES[part.status])].filter(Boolean).join(", ")}. ${says}`;
  return (
    <g
      ref={refTo}
      className="part"
      data-state={state}
      data-outside={part.outside || undefined}
      data-doubt={doubt || undefined}
      data-stated={part.status === "stated" || undefined}
      transform={`translate(${box.x} ${box.y})`}
      role="button"
      aria-label={label}
      aria-pressed={state === "on"}
      tabIndex={tabIndex}
      onMouseDown={(e) => e.preventDefault()} // chosen by hand, it needs no ring: that is for the keyboard
      onClick={() => onPick(part.id)}
      onFocus={() => onFocus(part.id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onPick(part.id);
        }
      }}
    >
      <rect className="ring" x="-7" y="-14" width={box.w + 14} height={box.h + 21} rx="9" />
      <rect className="shape" width={box.w} height={box.h} rx="6" />
      {!hollow && <path className="tile" fill={object.tile} d={card(tile.x, tile.y, tile.w, tile.h, box.tall ? [0, 0, 6, 6] : [0, 6, 6, 0])} />}
      {/* (named, so that the column of a phone can show the same one: PartObject.jsx) */}
      <g transform={`translate(${place.x} ${place.y}) scale(${place.k})`} dangerouslySetInnerHTML={{ __html: `<g id="object-${part.id}" class="${hollow ? "object hollow" : "object"}">${object.markup}</g>` }} />
      {box.terminal ? <path className="tag" d={card(0, 0, 23, box.h, [6, 0, 0, 6])} /> : <rect className="tag" x="8" y="-8" width="22" height="16" rx="3" />}
      <text className="tag-number" x={box.terminal ? 11.5 : 19} y={box.terminal ? box.h / 2 + 4 : 4}>{part.n}</text>{" "}
      {names.map((line, i) => [<text key={i} className="name" x={left} y={top + i * 15} style={fitting(line, NAME)}>{line}</text>, " "])}
      {stack && !box.terminal && <text className="made" x={left} y={top + names.length * 15 + 1} style={fitting(stack, MADE, "regular")}>{stack}</text>}
      {" "}
      {NOTES[part.status] && <text className="doubt-word" x={box.w} y={box.h + 14}>{t(NOTES[part.status])}</text>}
    </g>
  );
});

const Line = memo(({ line, lit, onPick }) => {
  const { dash, wide } = LINES[line.type];
  const doubt = line.status === "planned" || line.status === "unknown";
  const weight = (line.main ? 2 : 1.3) + (wide ? 0.6 : 0);
  const on = (ids) => !lit || ids.some((id) => lit.has(id));
  return (
    <g className="line" style={{ "--c": doubt ? "var(--color-pencil-chalk)" : lineColor(line.type) }}>
      {line.pieces.map((piece, i) => (
        <g key={i} data-off={!on(piece.ids) || undefined}>
          <path className="stroke" d={curve(piece.points)} strokeWidth={lit && on(piece.ids) ? weight + 0.6 : weight} strokeDasharray={dash?.join(" ")} />
          {/* A wider, invisible line to catch the pointer */}
          <path className="reach" d={curve(piece.points)} onClick={() => onPick(piece.ids.find((id) => lit?.has(id)) ?? piece.ids[0])} />
        </g>
      ))}
      {line.dots.map(([x, y]) => (
        <circle key={`${x},${y}`} cx={x} cy={y} r={line.main ? 3.2 : 2.7} data-off={!on(line.ids) || undefined} />
      ))}
      {line.heads.map((h) => (
        <path
          key={`${h.x},${h.y}`}
          className="head"
          d="M0 0L-8.5 -4.2L-8.5 4.2Z"
          data-off={!on(h.ids) || undefined}
          transform={`translate(${h.x} ${h.y}) rotate(${(Math.atan2(h.dy, h.dx) * 180) / Math.PI})`}
        />
      ))}
    </g>
  );
});

/** The arrow keys go to the nearest part that way. */
const nextPart = (parts, from, key) => {
  const [dx, dy] = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[key];
  const centre = (p) => [p.box.x + p.box.w / 2, p.box.y + Math.min(p.box.h, 64) / 2];
  const [x, y] = centre(from);
  let best = null;
  for (const p of parts) {
    if (p === from) continue;
    const [px, py] = centre(p);
    const along = (px - x) * dx + (py - y) * dy;
    if (along <= 4) continue;
    const across = Math.abs((px - x) * dy) + Math.abs((py - y) * dx);
    const cost = along + across * 2.4;
    if (!best || cost < best.cost) best = { p, cost };
  }
  return best?.p ?? null;
};

export const Plan = ({ viewer, title, hint = t("Slide the drawing sideways to see all of it.") }) => {
  const { drawing, index, lit, shows, flow, step, pick, pickPart, pickLine, clear, setAt, sheetRef, coming } = viewer;
  const [stop, setStop] = useState(index.parts[0].id);
  const refs = useRef({});
  const scroller = useRef(null);
  const current = flow?.steps[step];
  const path = current ? pathOf(current, drawing) : null;

  // What is being looked at stays in sight. On a narrow screen the drawing slides sideways to it…
  const one = lit && (flow || pick?.kind === "part") ? [...lit.parts].find(([, state]) => state === "on")[0] : null;
  const behavior = () => (calm() ? "auto" : "smooth");
  useEffect(() => {
    const box = scroller.current;
    if (!lit?.parts.size || box.scrollWidth <= box.clientWidth + 4) return;
    const boxes = (one ? [one] : [...lit.parts.keys()]).map((id) => index.part(id).box);
    const scale = box.scrollWidth / drawing.width;
    const [left, right] = [Math.min(...boxes.map((b) => b.x)) * scale, Math.max(...boxes.map((b) => b.x + b.w)) * scale];
    if (left >= box.scrollLeft + 8 && right <= box.scrollLeft + box.clientWidth - 8) return;
    box.scrollTo({ left: Math.max(0, (left + right) / 2 - box.clientWidth / 2), behavior: behavior() });
  }, [lit]);
  // …and the page moves up when the words about it (Strip.jsx) would cover it
  useEffect(() => {
    const box = scroller.current;
    if (!one || box.closest("[data-covered]")) return; // (the model has its own camera)
    const uncover = () => {
      const strip = sheetRef.current.querySelector(".strip"); // (a phone has none: Column.jsx)
      if (!strip) return;
      const end = Math.min(window.innerHeight, strip.getBoundingClientRect().top) - 12;
      const { top, height } = refs.current[one].getBoundingClientRect();
      const hidden = top + Math.min(height, 110) - end; // of a tall part, only its name
      if (top < 0) window.scrollBy({ top: top - 12, behavior: behavior() });
      else if (hidden > 0) window.scrollBy({ top: Math.min(hidden, top - 12), behavior: behavior() });
    };
    const { top, bottom } = box.getBoundingClientRect();
    const seen = Math.min(bottom, window.innerHeight) - Math.max(top, 0);
    if (seen > window.innerHeight / 4) return uncover();
    // The drawing is out of sight: wait if a link in the text is bringing it back, else leave the reader alone
    if (!coming.current) return;
    window.addEventListener("scrollend", uncover, { once: true });
    return () => window.removeEventListener("scrollend", uncover);
  }, [lit]);

  const focus = useCallback((id) => {
    setStop(id);
    setAt(id);
  }, []);
  const onKeyDown = (e) => {
    if (e.key === "Escape") return clear();
    if (!e.key.startsWith("Arrow")) return;
    const next = nextPart(index.parts, index.part(stop), e.key);
    e.preventDefault();
    if (next) refs.current[next.id]?.focus();
  };

  return (
    <>
      <p className="plan-hint">{hint}</p>
      <div ref={scroller} className="plan-scroll" tabIndex={-1}>
        <svg
          className="plan"
          viewBox={`0 0 ${drawing.width} ${drawing.height}`}
          style={{ "--w": `${drawing.width}px`, "--ratio": drawing.height / drawing.width }}
          role="group"
          aria-label={t("Architecture of {title}: {parts} parts, {lines} connections. Use the arrow keys to go from part to part, Enter to open one.", { title, parts: index.parts.length, lines: index.lines.length })}
          data-lit={lit ? true : undefined}
          onKeyDown={onKeyDown}
          onBlur={() => setAt(null)}
          onClick={(e) => e.target === e.currentTarget && clear()}
        >
          {drawing.zones.map((zone) => (
            <g key={zone.id} className="zone" onClick={clear}>
              {zone.rects.map((r, i) => (
                <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} rx={zone.rects.length > 1 ? 0 : 10} />
              ))}
              <text x={zone.at.x} y={zone.at.y}>{zone.label}</text>
            </g>
          ))}
          <g aria-hidden="true">
            {drawing.lines.filter((line) => shows(line.type) || line.ids.some((id) => lit?.lines.has(id))).map((line) => (
              <Line key={line.ids.join()} line={line} lit={lit?.lines} onPick={pickLine} />
            ))}
          </g>
          {index.parts.map((part) => (
            <Part
              key={part.id}
              part={part}
              object={drawing.objects[part.id]}
              says={describe(part, index)}
              state={lit ? lit.parts.get(part.id) ?? "off" : "rest"}
              tabIndex={part.id === stop ? 0 : -1}
              onPick={pickPart}
              onFocus={focus}
              refTo={(el) => (refs.current[part.id] = el)}
            />
          ))}
          {/* Which way it goes: beads run from the one who asks to the one who answers */}
          <g className="beads" aria-hidden="true">
            {!flow && lit && [...lit.lines.keys()].map((id) => <path key={id} d={curve(drawing.routes[id])} />)}
            {path && (
              <g key={`${flow.id}-${step}`} className="packet">
                {current.via.map((id) => (
                  <path key={id} className="track" d={curve(current.back ? [...drawing.routes[id]].reverse() : drawing.routes[id])} />
                ))}
                {!calm() && <circle r="7">
                  <animateMotion dur={`${Math.max(0.9, 0.55 * current.via.length + 0.4)}s`} repeatCount="indefinite" path={curve(path, 1)} calcMode="linear" />
                </circle>}
              </g>
            )}
          </g>
        </svg>
      </div>
    </>
  );
};
