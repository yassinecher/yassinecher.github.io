// Which words of a project are for the reader: these are translated, the rest (ids, paths, code,
// addresses) is the same in every language. The build uses it to write the French files, and
// `npm run check` to make sure that no sentence was forgotten.

const TEXTS = {
  project: ["title", "tagline", "kind", "context", "period.label", "state", "role.title", "role.team", "role.mine.*", "role.others.*", "role.othersTitle", "users.*.name", "users.*.needs", "brief.problem", "brief.built", "brief.hardest", "brief.solved", "brief.result", "objectives.*", "figures.*.value", "figures.*.label", "figures.*.source", "cover.alt", "gallery.*.caption", "gallery.*.alt", "evidence.note", "sources.*.label", "lessons.*", "limitations.*", "improvements.*", "results.intro", "results.source", "results.rows.*.what", "results.rows.*.before", "results.rows.*.after"],
  architecture: ["summary", "zones.*.label", "height.label", "height.says", "components.*.name", "components.*.does", "components.*.why", "components.*.statusNote", "components.*.holds.*", "components.*.evidence.*", "connections.*.label", "connections.*.statusNote", "connections.*.evidence.*", "flows.*.title", "flows.*.steps.*.who", "flows.*.steps.*.text", "delivery.*.name", "delivery.*.does", "delivery.*.evidence.*"],
  challenges: ["title", "area", "problem", "difficulty", "solution", "changes.*.what", "changes.*.before", "changes.*.after", "measures.caption", "measures.columns.*", "measures.rows.*.*", "how", "alternatives.*.option", "alternatives.*.why", "tradeoffs", "impact", "code.note", "evidence.*"].map((path) => `challenges.*.${path}`),
  decisions: ["title", "context", "decision", "why", "consequences", "evidence.*"].map((path) => `decisions.*.${path}`),
};
/** What the cards and lists show of a project (vite-plugins/drawings.js, cardOf). */
export const CARD = ["title", "tagline", "kind", "context", "period.label", "state", "role.title", "role.team"];

/** "code:src/App.java" is a proof, "108" a number: nothing to translate. */
const isText = (value) => !/^[a-z][\w-]*:\S/.test(value) && /\p{L}{2}|\d\.\d|\d,\d{3}/u.test(value);

const at = (value, [key, ...rest], change) => {
  if (value === undefined || value === null) return value;
  if (key === undefined) return typeof value === "string" && isText(value) ? change(value) : value;
  if (key === "*") return Array.isArray(value) ? value.map((one) => at(one, rest, change)) : Object.fromEntries(Object.entries(value).map(([k, one]) => [k, at(one, rest, change)]));
  return key in value ? { ...value, [key]: at(value[key], rest, change) } : value;
};
const change = (paths, value, how) => paths.reduce((all, path) => at(all, path.split("."), how), value);

/** The same file with its texts changed. `name`: project, architecture, challenges or decisions. */
export const changeTexts = (name, value, how) => change(TEXTS[name], value, how);
export const changeCard = (card, how) => change(CARD, card, how);

/** The same for documentation.mdx, one paragraph at a time. `title` is for the names of the sections, which all projects share. */
export const changeWriting = (source, how, title = (text) => text) =>
  source
    .replace(/\r\n/g, "\n")
    .split(/(^```[\s\S]*?^```$)/m)
    .map((piece, i) => {
      if (i % 2) return piece; // code
      return piece
        .split(/(\n{2,})/)
        .map((block) => {
          const text = block.trim();
          if (!text || !/\p{L}{2}/u.test(text.replace(/<[^>]*\/>/g, ""))) return block;
          const section = text.match(/^## (.+)$/);
          return block.replace(text, () => (section ? `## ${title(section[1])}` : how(text)));
        })
        .join("");
    })
    .join("");
