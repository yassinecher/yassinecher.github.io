import mdx from "@mdx-js/rollup";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import remarkGfm from "remark-gfm";
import { slugOf } from "../src/lib/slug.js";
import { frenchFiles, frenchOf } from "./french.js";

// The case studies are written in MDX (src/projects/*/documentation.mdx). On top of plain MDX:
//   - every "##" heading gets an id, and the file exports `toc`, the page's own menu
//   - ```java title="Invented.java" keeps its title
//
// `documentation.mdx?fr` is the same text in French. Its headings keep the ids of the English ones, so
// a link to a section works in both languages, and so do the chapters (src/projects/chapters.js).

const text = (node) => (node.value ?? "") + (node.children ?? []).map(text).join("");

const ROOT = resolve(import.meta.dirname, "..");

const walk = (node, visit) => {
  visit(node);
  (node.children ?? []).forEach((child) => walk(child, visit));
};

const FRENCH = /[\\/]documentation\.fr\.mdx$/;
const headingsOf = (file) => [...readFileSync(file, "utf8").replace(/^```.*?^```/gms, "").matchAll(/^#+ (.+)$/gm)].map(([, title]) => title.trim());

const headingsAndCode = () => (tree, { path }) => {
  const toc = [];
  const english = FRENCH.test(path) ? headingsOf(path.replace(FRENCH, "/documentation.mdx")) : null;
  walk(tree, (node) => {
    if (node.type === "heading") {
      const title = text(node);
      const id = slugOf(english ? english.shift() : title);
      node.data = { ...node.data, hProperties: { ...node.data?.hProperties, id } };
      if (node.depth === 2) toc.push({ id, title });
    }
    if (node.type === "code") {
      const title = node.meta?.match(/title="([^"]*)"/)?.[1];
      node.data = { ...node.data, hProperties: { ...node.data?.hProperties, "data-lang": node.lang ?? "text", ...(title && { "data-title": title }) } };
    }
  });
  const value = JSON.stringify(toc);
  tree.children.unshift({
    type: "mdxjsEsm",
    value: `export const toc = ${value};`,
    data: {
      estree: {
        type: "Program",
        sourceType: "module",
        body: [
          {
            type: "ExportNamedDeclaration",
            specifiers: [],
            source: null,
            declaration: {
              type: "VariableDeclaration",
              kind: "const",
              declarations: [
                {
                  type: "VariableDeclarator",
                  id: { type: "Identifier", name: "toc" },
                  init: {
                    type: "ArrayExpression",
                    elements: toc.map((entry) => ({
                      type: "ObjectExpression",
                      properties: Object.entries(entry).map(([key, v]) => ({
                        type: "Property",
                        kind: "init",
                        method: false,
                        shorthand: false,
                        computed: false,
                        key: { type: "Identifier", name: key },
                        value: { type: "Literal", value: v, raw: JSON.stringify(v) },
                      })),
                    })),
                  },
                },
              ],
            },
          },
        ],
      },
    },
  });
};

export const caseStudies = () => ({
  enforce: "pre",
  ...mdx({ remarkPlugins: [remarkGfm, headingsAndCode] }),
  resolveId(source, importer) {
    if (!source.endsWith("/documentation.mdx?fr")) return null;
    const file = source.slice(0, -3);
    return (file.startsWith("/src/") ? join(ROOT, file) : resolve(dirname(importer), file)).replace(/\\/g, "/").replace(/\.mdx$/, ".fr.mdx");
  },
  load(id) {
    if (!FRENCH.test(id)) return null;
    const folder = dirname(id);
    [join(folder, "documentation.mdx"), ...frenchFiles(folder)].forEach((file) => this.addWatchFile(file));
    return frenchOf(folder).writing();
  },
});
