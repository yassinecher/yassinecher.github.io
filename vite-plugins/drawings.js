import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { layout } from "../src/architecture-renderer/layout.js";
import { miniature } from "../src/architecture-renderer/miniature.js";
import { compose } from "../src/architecture-renderer/objects/compose.js";
import { OUTLINE, TINTS } from "../src/architecture-renderer/objects/paints.js";
import { FINE, picture } from "../src/architecture-renderer/objects/picture.js";
import { frenchFiles, frenchOf } from "./french.js";

// Draws the architectures at build time:
//
//   import drawing from "./medianet/architecture.json?drawing"   the full geometry, with the objects
//   import solids from "./medianet/architecture.json?solids"     the same objects, for the 3D model
//   import thumb from "./medianet/architecture.json?thumb"       a light version, for lists
//   import emblem from "./medianet/look.json?emblem"             the object that stands for a project,
//   import robot from "../objects/robot.js?emblem"               or any other one, as a picture file
//   import card from "./medianet/project.json?card"              the few facts that a list shows
//
// And in French: "?fr" gives any of the files of a project with its texts translated (french.js), and
// "?fr-drawing", "?fr-thumb" and "?fr-card" what is made from them. A French name is often longer, so
// the drawing is laid out again for it.
//
// Finding the best way for every line takes a second or two per project, so nobody's browser has
// to do it. Results are kept in node_modules/.cache until the data or the layout changes.

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const RENDERER = resolve(here, "../src/architecture-renderer");
const LAYOUT = join(RENDERER, "layout.js");
const CACHE = resolve(here, "../node_modules/.cache/drawings");
const ASKED = /([\w-]+)\.(json|js)\?(fr|(?:fr-)?(?:drawing|thumb|card)|solids|emblem)$/;
// The name the module gets, architecture.drawing: not one ending in .json, or Vite's own JSON plugin
// would parse it again, nor in .js, or Vite would look for the file when it starts
const MADE = /[\\/]([\w-]+)\.(fr|(?:fr-)?(?:drawing|thumb|card)|solids|emblem)$/;

// Read once, with the code itself: a server that is still running the old layout must not save its
// results under the name of the new one
const VERSION = readFileSync(LAYOUT);
const memory = new Map();

export function draw(source) {
  const key = createHash("sha1").update(VERSION).update(source).digest("hex");
  if (memory.has(key)) return memory.get(key);
  const file = join(CACHE, `${key}.json`);
  let drawing;
  if (existsSync(file)) drawing = JSON.parse(readFileSync(file, "utf8"));
  else {
    drawing = layout(JSON.parse(source));
    mkdirSync(CACHE, { recursive: true });
    writeFileSync(file, JSON.stringify(drawing));
  }
  memory.set(key, drawing);
  return drawing;
}

const fileOf = (name) => join(RENDERER, "objects", `${name}.js`);
/** The solids of an object; read again when its file changes. */
const solidsOf = async (name) => (await import(`${pathToFileURL(fileOf(name)).href}?at=${statSync(fileOf(name)).mtimeMs}`)).default;

/** The picture of "vault", or of "drum+vault": { box, markup, tile }. */
export async function pictureOf(spec) {
  const [base, topic] = spec.split("+");
  const { box, markup, paint } = picture(compose(base, await solidsOf(base), topic && (await solidsOf(topic))));
  // What a composed object is about decides its colour, not the drum or the window under it
  return { box, markup, tile: TINTS[topic ? picture(await solidsOf(topic)).paint : paint] };
}
const picturesOf = async (parts) => Object.fromEntries(await Promise.all(Object.entries(parts).map(async ([id, spec]) => [id, await pictureOf(spec)])));

// An object in a file of its own: painted, so its colours do not follow the page
const STYLE = `<style>path{fill:currentColor;stroke:currentColor;stroke-width:1.5}.l{fill:none;stroke:${OUTLINE};stroke-width:4.4;stroke-linejoin:round;stroke-linecap:round}</style>`;
const asFile = ({ box, markup }) => `<svg xmlns="http://www.w3.org/2000/svg" width="${box[2] / FINE}" height="${box[3] / FINE}" viewBox="${box.join(" ")}">${STYLE}${markup}</svg>`;

// Everything but the long texts and the proofs, which come with the page of the project
const cardOf = ({ slug, title, kind, context, tagline, categories, year, period, role, state, technologies, links, evidence, featured }) => ({
  slug, title, kind, context, tagline, categories, year, period, role: { title: role.title, team: role.team }, state, technologies, links, level: evidence.level, featured,
});

const asModule = (value) => ({ code: `export default JSON.parse(${JSON.stringify(JSON.stringify(value))})`, map: null });

export const drawings = () => {
  let building = false;
  let base = "/";
  const written = new Set();
  /** An object as a file of the site, named after what is in it: the text of the pages (pages.js) and
   *  the application are built one after the other, and have to find the same name. */
  const fileFor = (plugin, name, svg) => {
    const fileName = `assets/${name.replace(/\W+/g, "-")}-${createHash("sha1").update(svg).digest("hex").slice(0, 8)}.svg`;
    if (!written.has(fileName)) plugin.emitFile({ type: "asset", fileName, source: svg });
    written.add(fileName);
    return base + fileName;
  };
  return {
    name: "drawings",
    enforce: "pre",
    configResolved(config) {
      building = config.command === "build";
      base = config.base;
    },
    resolveId(source, importer) {
      const kind = source.match(ASKED)?.[3];
      if (!kind) return null;
      const file = source.slice(0, source.lastIndexOf("?"));
      // import.meta.glob writes some paths from the root of the project ("/src/…")
      const path = file.startsWith("/src/") ? join(root, file) : resolve(dirname(importer), file);
      return path.replace(/\\/g, "/").replace(/\.(json|js)$/, `.${kind}`);
    },
    async load(id) {
      const [, file, asked] = id.match(MADE) ?? [];
      if (!asked) return null;
      const folder = dirname(id);
      const french = asked.startsWith("fr") ? frenchOf(folder) : null;
      const kind = asked.replace(/^fr-/, "");
      if (french) frenchFiles(folder).forEach((name) => this.addWatchFile(name));
      const read = (name) => {
        this.addWatchFile(join(folder, name));
        return readFileSync(join(folder, name), "utf8");
      };
      /** The file itself, or the same in French. */
      const given = (name) => {
        const text = read(`${name}.json`);
        return french ? french.file(name) : JSON.parse(text);
      };
      if (kind === "fr") return asModule(given(file));
      if (kind === "card") return asModule(cardOf(given("project")));
      const watchObjects = (specs) => new Set(specs.flatMap((s) => s.split("+"))).forEach((name) => this.addWatchFile(fileOf(name)));
      const look = file === "look" || file === "architecture" ? JSON.parse(read("look.json")) : { emblem: file };
      if (kind === "emblem") {
        watchObjects([look.emblem]);
        const one = await pictureOf(look.emblem);
        const svg = asFile(one);
        const src = building ? fileFor(this, look.emblem, svg) : `data:image/svg+xml,${encodeURIComponent(svg)}`;
        return asModule({ src, width: one.box[2] / FINE, height: one.box[3] / FINE, tile: one.tile });
      }
      const specs = Object.values(look.parts);
      watchObjects(specs);
      if (kind === "solids") {
        const names = [...new Set(specs.flatMap((s) => s.split("+")))];
        const one = (spec) => {
          const [base, topic] = spec.split("+").map((name) => `o${names.indexOf(name)}`);
          return topic ? `compose(${JSON.stringify(spec.split("+")[0])}, ${base}, ${topic})` : base;
        };
        return {
          code: [
            `import { compose } from ${JSON.stringify(join(RENDERER, "objects/compose.js").replace(/\\/g, "/"))};`,
            ...names.map((name, i) => `import o${i} from ${JSON.stringify(fileOf(name).replace(/\\/g, "/"))};`),
            `export default { ${Object.entries(look.parts).map(([part, spec]) => `${JSON.stringify(part)}: ${one(spec)}`).join(", ")} };`,
          ].join("\n"),
          map: null,
        };
      }
      const architecture = given("architecture");
      this.addWatchFile(LAYOUT);
      const drawing = draw(french ? JSON.stringify(architecture) : read("architecture.json"));
      const objects = await picturesOf(look.parts);
      return asModule(kind === "drawing" ? { ...drawing, objects } : miniature(architecture, drawing, objects));
    },
  };
};
