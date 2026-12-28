// Runs before every build (npm run check). The pages are made from the files in src/projects, so
// this reads them all and stops the build when two of them disagree: an unknown part, a request
// that jumps from one place to another, a proof that points nowhere, a missing picture.
// It also makes sure that every sentence has its French, and that no French is left over.
// What each file holds: src/projects/README.md

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { KINDS } from "../src/architecture-renderer/graph.js";
import { LINES } from "../src/architecture-renderer/lines.js";
import { experience, stack } from "../src/data/profile.js";
import { technologies } from "../src/data/technologies.js";
import { chapterOf } from "../src/projects/chapters.js";
import { branches, order } from "../src/projects/tree.js";
import { draw } from "../vite-plugins/drawings.js";
import { frenchOf } from "../vite-plugins/french.js";
import { interfaceWords } from "./interface-words.mjs";

const STATUS = ["verified", "inferred", "stated", "planned", "unknown"];
const LEVELS = ["source", "partial", "stated"];
const VISIBILITY = ["public", "private", "unpublished"];
// The blocks a case study may use
const BLOCKS = ["Users", "Goals", "Mine", "Decisions", "Part", "MyParts", "FlowLinks", "Gallery", "Challenges", "ChallengeLink", "Stores", "Outside", "Delivery", "Results", "Lessons", "Limits", "Improvements"];
const PLACEHOLDER = /\b(TODO|TBD|lorem ipsum|to be confirmed|coming soon)\b/i;

const root = new URL("../", import.meta.url);
const read = (path) => (existsSync(new URL(path, root)) ? readFileSync(new URL(path, root), "utf8") : null);
const plain = (reference) => reference.split("@")[0]; // "angular@16" is about "angular"
const problems = [];
let project = "";
const say = (words) => problems.push(`${project}: ${words}`);
const expect = (condition, words) => condition || say(words);
const unique = (items, what) => {
  const seen = new Set();
  for (const { id } of items) {
    expect(id && !seen.has(id), `two ${what} are called "${id}"`);
    seen.add(id);
  }
  return seen;
};

const folders = readdirSync(new URL("src/projects/", root), { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name);
const all = folders.map((folder) => {
  const json = (name) => {
    const text = read(`src/projects/${folder}/${name}.json`);
    try {
      return text && JSON.parse(text);
    } catch (error) {
      problems.push(`${folder}/${name}.json: ${error.message}`);
      return null;
    }
  };
  return {
    folder,
    profile: json("project"),
    architecture: json("architecture"),
    look: json("look"),
    challenges: json("challenges")?.challenges ?? [],
    decisions: json("decisions")?.decisions ?? [],
    text: read(`src/projects/${folder}/documentation.mdx`) ?? "",
  };
});
const slugs = all.map((one) => one.profile?.slug);

const picture = (src) => expect(existsSync(new URL(`public/${src}`, root)), `the picture ${src} is missing`);
const proof = (list = [], where, sources) => {
  for (const reference of list) {
    const key = reference.match(/^([a-z][\w-]*):/)?.[1];
    if (key) expect(sources[key], `${where} is proved by "${reference}", and "${key}" is not one of the sources`);
  }
};

function checkProfile({ folder, profile: p, architecture }) {
  for (const key of ["slug", "title", "tagline", "kind", "context", "period", "state", "categories", "role", "technologies", "sources", "evidence", "links"])
    if (p[key] === undefined) return say(`"${key}" is missing from project.json`);
  expect(order.filter((name) => name === folder).length === 1, "has to be in one branch of src/projects/tree.js");
  expect(slugs.filter((slug) => slug === p.slug).length === 1, `another project has the address "${p.slug}"`);
  expect(p.categories.length, "belongs to no kind of project");
  expect(LEVELS.includes(p.evidence.level), `unknown level of proof "${p.evidence.level}"`);
  for (const id of p.technologies) expect(technologies[plain(id)], `unknown technology "${id}"`);
  for (const [key, source] of Object.entries(p.sources)) {
    expect(VISIBILITY.includes(source.visibility), `source "${key}" does not say who can open it`);
    // A link to a private repository is a 404 for everybody else
    if (source.url && source.visibility !== "public") expect(!p.links.some((link) => link.url.startsWith(source.url)), `links to "${key}", which visitors cannot open`);
  }
  if (p.cover) picture(p.cover.src);
  for (const { src } of p.gallery ?? []) picture(src);
  for (const figure of p.figures ?? []) proof([figure.source], `the figure "${figure.label}"`, p.sources);
  // A technology that no part and no delivery step uses leaves the reader with nothing to look at
  const used = new Set([...(architecture?.components ?? []), ...(architecture?.delivery ?? [])].flatMap((c) => (c.tech ?? []).map(plain)));
  if (architecture) for (const id of p.technologies) expect(used.has(plain(id)), `"${id}" is in the technologies, but nothing is made with it`);
}

function checkArchitecture({ folder, profile, architecture: a }) {
  const parts = unique(a.components, "parts");
  const lines = unique(a.connections, "connections");
  const zones = unique(a.zones, "zones");
  const part = Object.fromEntries(a.components.map((c) => [c.id, c]));
  const line = Object.fromEntries(a.connections.map((c) => [c.id, c]));
  const listed = new Set(profile.technologies.map(plain));
  for (const c of a.components) {
    expect(c.name && c.does, `part "${c.id}" has no name or does nothing`);
    expect(KINDS[c.kind], `part "${c.id}" is of the unknown kind "${c.kind}"`);
    expect(zones.has(c.zone), `part "${c.id}" is in the unknown zone "${c.zone}"`);
    expect(STATUS.includes(c.status), `part "${c.id}" has the unknown status "${c.status}"`);
    expect(c.evidence?.length, `part "${c.id}" comes without a proof`);
    if (c.project) expect(slugs.includes(c.project), `part "${c.id}" is another project, "${c.project}", that does not exist`);
    // What another project is made with is written on its own page
    if (!c.project) for (const id of c.tech ?? []) expect(listed.has(plain(id)), `part "${c.id}" is made with "${id}", which is not in the technologies of the project`);
    for (const id of c.tech ?? []) expect(technologies[plain(id)], `part "${c.id}" is made with the unknown technology "${id}"`);
    proof(c.evidence, `part "${c.id}"`, profile.sources);
  }
  for (const step of a.delivery ?? []) {
    expect(step.name && step.does, `a delivery step has no name or does nothing`);
    for (const id of step.tech ?? []) expect(listed.has(plain(id)), `the delivery step "${step.name}" uses "${id}", which is not in the technologies of the project`);
    proof(step.evidence, `the delivery step "${step.name}"`, profile.sources);
  }
  for (const c of a.connections) {
    if (!expect(parts.has(c.from) && parts.has(c.to), `connection "${c.id}" goes from "${c.from}" to "${c.to}"`)) continue;
    expect(LINES[c.type], `connection "${c.id}" is of the unknown type "${c.type}"`);
    expect(c.label, `connection "${c.id}" does not say what travels on it`);
    proof(c.evidence, `connection "${c.id}"`, profile.sources);
    if (c.type === "sql") expect(part[c.from].kind !== "database" && part[c.to].kind === "database", `connection "${c.id}" is a query, but it goes from a ${part[c.from].kind} to a ${part[c.to].kind}`);
  }
  if (a.height) expect(a.height.label && a.components.some((c) => c.size?.[a.height.of]), `heights are measured in "${a.height.of}", and no part has any`);

  unique(a.flows ?? [], "flows");
  for (const flow of a.flows ?? []) {
    let here = null;
    let start = null;
    let answered = false;
    for (const [i, step] of flow.steps.entries()) {
      const where = `"${flow.title}", step ${i + 1},`;
      expect(step.text, `${where} says nothing`);
      if (step.at ? !parts.has(step.at) : !step.via?.length || !step.via.every((id) => lines.has(id))) {
        say(`${where} goes through something unknown: ${step.at ?? step.via}`);
        continue;
      }
      const hops = step.at ? [[step.at, step.at]] : step.via.map((id) => (step.back ? [line[id].to, line[id].from] : [line[id].from, line[id].to]));
      for (const [n, [from, to]] of hops.entries()) {
        // `who` starts again from somewhere else; everything else goes on from where it is
        if (here && !(n === 0 && step.who)) expect(here === from, `${where} leaves from "${from}", but the request is at "${here}"`);
        start ??= from;
        here = to;
        answered ||= Boolean(step.back) && here === start;
      }
    }
    // Rows come back through a program: nobody reads a database directly. Once the person has their
    // answer, events may go on from service to service and end where they are kept.
    expect(answered || !["database", "broker"].includes(part[here]?.kind), `"${flow.title}" ends in "${here}", and the answer never comes back`);
  }

  checkDrawing(read(`src/projects/${folder}/architecture.json`));
}

/** No part on another one, and a way for every line. */
function checkDrawing(source, where = "on the drawing") {
  const a = JSON.parse(source);
  const drawing = draw(source);
  const boxes = a.components.map((c) => ({ id: c.id, ...drawing.boxes[c.id] }));
  const apart = (b, o) => b.x + b.w <= o.x || o.x + o.w <= b.x || b.y + b.h <= o.y || o.y + o.h <= b.y;
  boxes.forEach((b, i) => boxes.slice(i + 1).forEach((o) => expect(apart(b, o), `"${b.id}" and "${o.id}" overlap ${where}`)));
  for (const { id } of a.connections) expect(drawing.routes[id]?.length > 1, `the line "${id}" found no way ${where}`);
}

// Every sentence has its French, and the French says things about the same parts
const tagsOf = (text) => (text.match(/<[A-Z][^>]*>|\]\([^)]*\)/g) ?? []).sort().join(" ");
const holesOf = (text) => (text.match(/\{\w+\}/g) ?? []).sort().join(" ");
function checkFrench({ folder, architecture, text }) {
  const dictionary = JSON.parse(read(`src/projects/${folder}/fr.json`) ?? "null");
  if (!dictionary) return say("has no fr.json: its page would be in English on the French site");
  const used = new Set();
  const french = frenchOf(fileURLToPath(new URL(`src/projects/${folder}`, root)), {
    onUse: (english) => used.add(english),
    onMissing: (english) => say(`no French for "${english}"`),
  });
  for (const name of ["project", "architecture", "challenges", "decisions"]) if (read(`src/projects/${folder}/${name}.json`)) french.file(name);
  expect(tagsOf(french.writing()) === tagsOf(text), "the French documentation does not have the same blocks and links as the English one");
  for (const english of [...Object.keys(dictionary.texts), ...dictionary.same]) expect(used.has(english), `fr.json translates a sentence that is not there any more: "${english}"`);
  if (architecture) checkDrawing(JSON.stringify(french.file("architecture")), "on the French drawing");
}
function checkInterface() {
  const dictionary = JSON.parse(read("src/i18n/interface.fr.json"));
  const chapters = [...JSON.stringify(all).matchAll(/"report:([^"]+)"/g)].map(([, name]) => name);
  const words = new Set([...interfaceWords().keys(), ...chapters, ...all.flatMap(({ profile }) => [...(profile?.categories ?? []), ...(profile?.links ?? []).map((link) => link.label)])]);
  for (const english of words) expect(dictionary[english], `no French for "${english}"`);
  for (const [english, french] of Object.entries(dictionary)) {
    expect(words.has(english), `nobody says "${english}" any more`);
    expect(holesOf(english) === holesOf(french), `"${french}" does not have the same {names} as the English`);
  }
}

// The light and the objects of a project. A thing is drawn once in a drawing, so that every part
// can be told from the others at a glance.
const object = (name) => name.split("+").every((one) => existsSync(new URL(`src/architecture-renderer/objects/${one}.js`, root)));
function checkLook({ look, architecture }) {
  if (!look) return say("has no look.json");
  expect(/^#[0-9a-f]{6}$/.test(look.light), `its light is "${look.light}", which is not a colour like #8f3a1c`);
  expect(look.emblem && object(look.emblem), `its emblem "${look.emblem}" is not in src/architecture-renderer/objects`);
  const parts = look.parts ?? {};
  for (const { id } of architecture?.components ?? []) expect(parts[id], `part "${id}" has no object in look.json`);
  for (const [id, name] of Object.entries(parts)) {
    expect(architecture?.components.some((c) => c.id === id), `look.json has an object for "${id}", which is not a part`);
    expect(object(name), `the object "${name}" of part "${id}" is not in src/architecture-renderer/objects`);
    expect(Object.values(parts).filter((other) => other === name).length === 1, `"${name}" is drawn twice`);
  }
}

function checkStory({ profile, architecture, challenges, decisions, text }) {
  const parts = new Set((architecture?.components ?? []).map((c) => c.id));
  const named = {
    Part: parts,
    ChallengeLink: unique(challenges, "challenges"),
    Decisions: unique(decisions, "decisions"),
  };
  for (const c of challenges) {
    expect(c.title && c.problem && c.solution, `challenge "${c.id}" is not finished`);
    for (const id of c.parts ?? []) expect(parts.has(id), `challenge "${c.id}" is about the unknown part "${id}"`);
    // The code links to its file through one of the proofs, which says in which repository it is
    if (c.code) expect(c.code.source && c.evidence?.some((reference) => reference.endsWith(`:${c.code.path}`)), `the code of challenge "${c.id}" is from "${c.code.path}", which is not one of its proofs`);
  }
  for (const d of decisions) expect(d.context && d.decision && d.why && d.consequences, `decision "${d.id}" is not finished: it needs its situation, its reason (why) and what it costs`);
  const { hardest, solved, solvedIn = [] } = profile.brief;
  expect(!hardest || solved, "says what the hardest part was, and not how it was solved (brief.solved)");
  for (const id of solvedIn) expect(named.ChallengeLink.has(id), `brief.solvedIn names the unknown challenge "${id}"`);
  for (const item of [...challenges, ...decisions]) {
    expect(STATUS.includes(item.status), `"${item.id}" has the unknown status "${item.status}"`);
    expect(item.evidence?.length, `"${item.id}" comes without a proof`);
    proof(item.evidence, `"${item.id}"`, profile.sources);
  }
  const sections = [...text.replace(/^```.*?^```/gms, "").matchAll(/^## (.+)$/gm)].map(([, title]) => title.trim());
  expect(sections.length, "has no documentation.mdx, or one without sections");
  for (const title of sections) expect(chapterOf(title), `the section "${title}" belongs to no chapter of src/projects/chapters.js`);
  for (const [, block, attributes] of text.matchAll(/<([A-Z]\w*)([^>]*)>/g)) {
    expect(BLOCKS.includes(block), `the documentation uses the unknown block <${block}>`);
    if (named[block]) for (const [, id] of attributes.matchAll(/"([^"]+)"/g)) expect(named[block].has(id), `the documentation asks <${block}> for "${id}", which does not exist`);
  }
  for (const [, slug] of text.matchAll(/\(\/projects\/([\w-]+)/g)) expect(slugs.includes(slug), `the documentation links to "/projects/${slug}", which does not exist`);
}

// The case study of this site is about files that are right here: they must exist, and a size that
// was counted in them must still be about right.
function checkOwnFiles({ profile, architecture, challenges, decisions }) {
  const [key] = Object.entries(profile.sources).find(([, source]) => source.commit === "main") ?? [];
  if (!key) return;
  const mine = (list = []) => list.filter((reference) => reference.startsWith(`${key}:`)).map((reference) => reference.slice(key.length + 1));
  for (const item of [...architecture.components, ...architecture.delivery, ...challenges, ...decisions]) {
    const files = mine(item.evidence);
    for (const file of files) expect(existsSync(new URL(file, root)), `"${item.name ?? item.title}" is proved by ${file}, which does not exist`);
    if (!item.size?.lines) continue;
    const now = files.reduce((sum, file) => sum + (read(file)?.split("\n").length ?? 0), 0);
    expect(Math.abs(now - item.size.lines) <= now * 0.1, `"${item.name}" is said to have ${item.size.lines} lines, and its files have ${now}`);
  }
  const flat = (words) => words.replace(/\s+/g, " ");
  for (const { id, code } of challenges) if (code) expect(flat(read(code.path) ?? "").includes(flat(code.source)), `the code of challenge "${id}" is no longer in ${code.path}`);
}

for (const one of all) {
  project = one.folder;
  if (!one.profile) {
    say("has no project.json");
    continue;
  }
  // Code is quoted as it is, whatever it says
  const quoted = one.challenges.map(({ code, ...rest }) => rest);
  const words = JSON.stringify([one.profile, one.architecture, quoted, one.decisions]) + one.text.replace(/^```.*?^```/gms, "");
  expect(!PLACEHOLDER.test(words), `still holds a placeholder: "${words.match(PLACEHOLDER)?.[0]}"`);
  checkProfile(one);
  if (one.architecture) checkArchitecture(one);
  checkLook(one);
  checkStory(one);
  checkOwnFiles(one);
  checkFrench(one);
}
project = "src/i18n/interface.fr.json";
checkInterface();
project = "src/data/profile.js";
for (const { group, items } of stack) for (const id of items) expect(technologies[id], `unknown technology "${id}" in ${group}`);
for (const item of experience) if (item.project) expect(slugs.includes(item.project), `"${item.title}" links to the unknown project "${item.project}"`);
project = "src/projects/tree.js";
for (const folder of order) expect(folders.includes(folder), `names "${folder}", which does not exist`);
for (const branch of branches) expect(object(branch.object), `the branch "${branch.title}" has the unknown object "${branch.object}"`);

if (problems.length) {
  console.error(`${problems.length} things do not agree in src/projects:\n${problems.map((p) => `  - ${p}`).join("\n")}`);
  process.exit(1);
}
const count = (list) => all.reduce((sum, one) => sum + list(one).length, 0);
console.log(
  `${all.length} projects agree: ${count((p) => p.architecture?.components ?? [])} parts, ${count((p) => p.architecture?.connections ?? [])} connections, ` +
    `${count((p) => p.challenges)} challenges, ${count((p) => p.decisions)} decisions. All of it in French too.`
);
