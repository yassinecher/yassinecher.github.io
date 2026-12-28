// Questions about an architecture that every view asks: who talks to whom, what a step of a flow
// lights up, which way it runs. No drawing here, only the project's own data.

import { tech } from "../data/technologies.js";
import { msg, t } from "../i18n/language.js";

export const KINDS = {
  web: msg("Web application"),
  mobile: msg("Mobile screen"),
  server: msg("Server"),
  proxy: msg("Reverse proxy"),
  gateway: msg("API gateway"),
  registry: msg("Service registry"),
  service: msg("Service"),
  module: msg("Module"),
  job: msg("Scheduled job"),
  ai: msg("AI service"),
  database: msg("Database"),
  broker: msg("Message broker"),
  storage: msg("File storage"),
  external: msg("Another company's service"),
  identity: msg("Sign-in and permissions"),
  file: msg("File"),
  device: msg("Device"),
};

/** Who made a part, on a team project. Another company's service is connected, not made. */
export const madeBy = ({ by, outside }) =>
  by && (outside ? { me: t("Connected by me"), team: t("Connected by a teammate"), both: t("Connected by the team") } : { me: t("My work"), team: t("The work of a teammate"), both: t("Shared with my teammates") })[by];

/** Drawn in outline only: what belongs to others, was never built, or is only stated. */
export const isHollow = (part) => part.outside || ["planned", "unknown", "stated"].includes(part.status);

/** Indexes an architecture and its drawing once, for quick lookups. */
export function indexArchitecture(architecture, drawing) {
  // In a sentence, "account to account" says nothing when a service and its database share a name
  const shared = (c) => c.kind === "database" && architecture.components.some((other) => other !== c && other.name === c.name);
  const parts = architecture.components
    .map((c) => ({ ...c, called: shared(c) ? t("{name} database", { name: c.name }) : c.name, n: drawing.boxes[c.id].n, box: drawing.boxes[c.id], object: drawing.objects?.[c.id], technologies: (c.tech ?? []).map(tech) }))
    .sort((a, b) => a.n - b.n);
  const partById = Object.fromEntries(parts.map((p) => [p.id, p]));
  const lines = architecture.connections;
  const lineById = Object.fromEntries(lines.map((l) => [l.id, l]));
  return {
    parts,
    lines,
    part: (id) => partById[id],
    line: (id) => lineById[id],
    into: (id) => lines.filter((l) => l.to === id),
    outOf: (id) => lines.filter((l) => l.from === id),
    zones: architecture.zones,
    flows: architecture.flows ?? [],
    // Made with others: the drawing can then show which parts are mine
    team: parts.some((p) => p.by === "team"),
    types: [...new Set(lines.map((l) => l.type))],
  };
}

/** Where a step starts, the lines it takes with their direction, and where it ends. */
export function readStep(step) {
  if (step.at) return { hops: [], at: step.at };
  return { hops: step.via.map((id) => ({ id, back: !!step.back })), at: null };
}

/** The stops of a step, in order. */
export function stopsOf(step, index) {
  if (step.at) return [step.at];
  const stops = [];
  for (const id of step.via) {
    const line = index.line(id);
    const [a, b] = step.back ? [line.to, line.from] : [line.from, line.to];
    if (!stops.length) stops.push(a);
    stops.push(b);
  }
  return stops;
}

/**
 * What stands out, given what the reader is doing. Returns null when nothing is selected (then
 * everything is drawn normally), or:
 *   parts:  Map id → "on" (selected) | "near" (touched)
 *   lines:  Map id → 1 (runs as drawn) | -1 (the answer coming back)
 */
export function highlight(index, { flow, step, pick, technology }) {
  const parts = new Map();
  const lines = new Map();
  if (flow) {
    const current = flow.steps[step];
    const stops = stopsOf(current, index);
    stops.forEach((id) => parts.set(id, "near"));
    parts.set(stops[stops.length - 1], "on");
    if (current.via) current.via.forEach((id) => lines.set(id, current.back ? -1 : 1));
  } else if (pick?.kind === "part") {
    for (const l of [...index.into(pick.id), ...index.outOf(pick.id)]) {
      lines.set(l.id, 1);
      parts.set(l.from, "near").set(l.to, "near");
    }
    parts.set(pick.id, "on");
  } else if (pick?.kind === "line") {
    const l = index.line(pick.id);
    lines.set(l.id, 1);
    parts.set(l.from, "near").set(l.to, "near");
  } else if (pick?.kind === "mine") {
    for (const p of index.parts) if (p.by === "me" || p.by === "both") parts.set(p.id, p.by === "me" && !p.outside ? "on" : "near");
  } else if (technology && index.parts.some((p) => p.technologies.some((one) => one.id === technology))) {
    // (Docker, for example, holds the parts: none of them is made with it, so nothing is dimmed)
    for (const p of index.parts) if (p.technologies.some((one) => one.id === technology)) parts.set(p.id, "on");
  } else return null;
  return { parts, lines };
}

/** The points a step runs through, as one path in drawing coordinates. */
export function pathOf(step, drawing) {
  if (!step.via) return null;
  const all = [];
  for (const id of step.via) {
    const points = step.back ? [...drawing.routes[id]].reverse() : drawing.routes[id];
    // From one line to the next the packet goes through the part between them
    all.push(...points);
  }
  return all;
}

/** What the lines of a part say, for somebody who cannot see the drawing. */
export function describe(part, index) {
  const names = (list, end) => list.map((l) => `${index.part(l[end]).n} ${index.part(l[end]).called}`).join(", ");
  const into = index.into(part.id);
  const out = index.outOf(part.id);
  return [
    `${t(KINDS[part.kind])}.`,
    into.length ? t("Receives from {parts}.", { parts: names(into, "from") }) : "",
    out.length ? t("Sends to {parts}.", { parts: names(out, "to") }) : "",
  ]
    .filter(Boolean)
    .join(" ");
}
