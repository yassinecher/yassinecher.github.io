import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "vite";
import { LANGUAGES, inLanguage, language, ready, speak } from "../src/i18n/language.js";
import { aboutProject, aboutProjects, aboutSite } from "../src/lib/titles.js";
import { frenchOf } from "./french.js";

// GitHub Pages only serves files: it knows nothing of the addresses inside the application. So the
// build writes a file for each of them, with its own title, description, picture and text. A link to
// a project then has a preview, search engines can find it, and the page can be read before any code
// has arrived: the application takes over when it is there (src/main.jsx).
//
//   /projects/batigo      projects/batigo.html
//   /fr/projects/batigo   fr/projects/batigo.html, the same page in French (src/i18n)
//   an unknown address    404.html: no text, the application opens and shows what there is
//
// It also writes the list of all the addresses for search engines (sitemap.xml).

const ADDRESS = "https://yassinecher.github.io";
const PLACE = "<!-- title -->"; // in index.html
const ROOT = '<div id="root"></div>';
const here = dirname(fileURLToPath(import.meta.url));
const PROJECTS = resolve(here, "../src/projects");
const DICTIONARY = resolve(here, "../src/i18n/interface.fr.json");
const LOCALES = { en: "en_US", fr: "fr_FR" };

const safe = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/** The title and the rest of what is said about a page, in the language that is spoken now. `path`: without the language. */
const head = (path, { title, description }, picture = "og.jpg") =>
  [
    `<title>${safe(title)}</title>`,
    `<meta name="description" content="${safe(description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${safe(title)}" />`,
    `<meta property="og:description" content="${safe(description)}" />`,
    `<meta property="og:image" content="${ADDRESS}/${picture}" />`,
    `<meta property="og:url" content="${ADDRESS}${inLanguage(path)}" />`,
    `<meta property="og:locale" content="${LOCALES[language()]}" />`,
    ...Object.keys(LANGUAGES).map((code) => `<link rel="alternate" hreflang="${code}" href="${ADDRESS}${inLanguage(path, code)}" />`),
    `<link rel="alternate" hreflang="x-default" href="${ADDRESS}${path}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ].join("\n    ");

/** The application, built to run here without a browser: gives the text of the page at an address. */
const textOf = async (config, plugins) => {
  const outDir = resolve(config.root, "node_modules/.cache/pages");
  const { root, base } = config;
  await build({ root, base, configFile: false, publicDir: false, logLevel: "warn", plugins, build: { ssr: resolve(here, "../src/prerender.jsx"), outDir, emptyOutDir: true } });
  return (await import(pathToFileURL(join(outDir, "prerender.js")).href)).render;
};

/** What a page downloads, asked for at once and not one after the other: links for its <head>. */
const linksOf = (bundle, base) => {
  const files = Object.values(bundle);
  const chunkOf = (file) => files.find((f) => f.type === "chunk" && f.moduleIds.some((id) => id.replace(/\\/g, "/").endsWith(`/src/${file}`)));
  const withImports = (name, all = new Set()) => {
    if (!all.has(name) && bundle[name]) {
      all.add(name);
      bundle[name].imports.forEach((other) => withImports(other, all));
    }
    return all;
  };
  const known = withImports(files.find((f) => f.isEntry).fileName); // index.html has these
  const fonts = files.filter((f) => /assets\/(archivo|literata)-[^/]*\.woff2$/.test(f.fileName) && !/italic/.test(f.fileName));
  return (sources, later = []) => {
    const needed = (list) => list.map(chunkOf).filter(Boolean).flatMap((chunk) => [...withImports(chunk.fileName)]);
    const now = new Set(needed(sources).filter((name) => !known.has(name)));
    const then = new Set(needed(later).filter((name) => !known.has(name) && !now.has(name)));
    return [
      ...fonts.map((f) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="${base}${f.fileName}" />`),
      ...[...now].map((name) => `<link rel="modulepreload" crossorigin href="${base}${name}" />`),
      ...[...then].map((name) => `<link rel="modulepreload" crossorigin fetchpriority="low" href="${base}${name}" />`),
    ].join("\n    ");
  };
};

/** `content`: makes the plugins that read the application, for its second build. */
export const pages = (content) => {
  let config;
  return {
    name: "pages",
    apply: (_, { command, isSsrBuild }) => command === "build" && !isSsrBuild,
    configResolved(resolved) {
      config = resolved;
    },
    transformIndexHtml(html) {
      if (!html.includes(PLACE)) throw new Error(`index.html has no ${PLACE}: nowhere to write the title`);
      return html.replace(PLACE, () => head("/", aboutSite()));
    },
    async writeBundle(_, bundle) {
      const folder = resolve(config.root, config.build.outDir);
      const html = readFileSync(join(folder, "index.html"), "utf8");
      const own = head("/", aboutSite());
      // The styles go into the page. In a file of their own, a slow phone would have to ask for them
      // first and could show nothing until then. (The link that is switched off is for the
      // application: before it opens another page it looks for one, and would fetch the file.)
      const [sheet, name] = html.match(/<link rel="stylesheet"[^>]*href="[^"]*(assets\/[^"]+\.css)"[^>]*>/) ?? [];
      const styles = `<link rel="stylesheet" href="${config.base}${name}" disabled />\n    <style>${bundle[name]?.source}</style>`;
      for (const part of [own, ROOT, sheet, '<html lang="en"']) if (html.split(part).length !== 2) throw new Error(`index.html should have ${part?.split("\n")[0] ?? "a style sheet"} once: the other pages are made from it`);
      const text = await textOf(config, content());
      const links = linksOf(bundle, config.base);

      let inFolder; // "/fr" for the French pages
      const write = async (files, path, { about, picture, light, sources, later }) => {
        const page = html
          .replace('<html lang="en"', () => `<html lang="${language()}"${light ? ` style="--light: ${light}"` : ""}`)
          .replace(own, () => head(path, about, picture))
          .replace(sheet, () => `${links(sources, later)}\n    ${styles}`)
          .replace(ROOT, `<div id="root">${"\0"}</div>`)
          .split("\0")
          .join(await text(inLanguage(path)));
        for (const file of files) {
          const to = join(folder, inFolder, file);
          mkdirSync(dirname(to), { recursive: true });
          writeFileSync(to, page);
        }
      };
      writeFileSync(join(folder, "404.html"), html);

      const projects = readdirSync(PROJECTS, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map(({ name }) => {
          const read = (file) => JSON.parse(readFileSync(join(PROJECTS, name, file), "utf8"));
          const more = { folder: name, light: read("look.json").light };
          return { en: { ...read("project.json"), ...more }, fr: { ...frenchOf(join(PROJECTS, name)).file("project"), ...more } };
        });
      const french = { words: ready(JSON.parse(readFileSync(DICTIONARY, "utf8"))) };
      const PARTS = {
        en: ["project.json", "architecture.json", "architecture.drawing", "challenges.json", "decisions.json", "documentation.mdx"],
        fr: ["project.fr", "architecture.fr", "architecture.fr-drawing", "challenges.fr", "decisions.fr", "documentation.fr.mdx"],
      };
      for (const code of Object.keys(LANGUAGES)) {
        speak(code, french);
        inFolder = LANGUAGES[code].root;
        const all = projects.map((project) => project[code]);
        const words = code === "en" ? [] : ["i18n/french.js"];
        await write(code === "en" ? ["index.html"] : ["index.html", `../${code}.html`], "/", { about: aboutSite(), sources: ["pages/Home.jsx", ...words], later: ["scene/HomeRoom.jsx"] });
        // The pictures of the projects are in a folder of that name: the list is both a file and its index
        await write(["projects.html", "projects/index.html"], "/projects", { about: aboutProjects(all), sources: ["pages/ProjectsIndex.jsx", ...words] });
        for (const project of all) {
          await write([`projects/${project.slug}.html`], `/projects/${project.slug}`, {
            about: aboutProject(project),
            picture: project.cover?.src,
            light: project.light,
            sources: ["pages/ProjectDetail.jsx", ...words, ...PARTS[code].map((part) => `projects/${project.folder}/${part}`)],
          });
        }
      }
      speak("en");

      const addresses = ["/", "/projects", ...projects.map((p) => `/projects/${p.en.slug}`)];
      const list = Object.keys(LANGUAGES)
        .flatMap((code) => addresses.map((path) => `  <url><loc>${ADDRESS}${inLanguage(path, code)}</loc></url>`))
        .join("\n");
      writeFileSync(join(folder, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${list}\n</urlset>\n`);
      if (!existsSync(join(folder, "robots.txt"))) writeFileSync(join(folder, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${ADDRESS}/sitemap.xml\n`);
    },
  };
};
