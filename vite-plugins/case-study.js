import mdx from "@mdx-js/rollup";
import remarkGfm from "remark-gfm";

// The case studies are written in MDX (src/projects/*/documentation.mdx). On top of plain MDX:
//   - every "##" heading gets an id, and the file exports `toc`, the page's own menu
//   - ```java title="Invented.java" keeps its title

const text = (node) => (node.value ?? "") + (node.children ?? []).map(text).join("");
export const slugOf = (title) =>
  title
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");

const walk = (node, visit) => {
  visit(node);
  (node.children ?? []).forEach((child) => walk(child, visit));
};

const headingsAndCode = () => (tree) => {
  const toc = [];
  walk(tree, (node) => {
    if (node.type === "heading") {
      const title = text(node);
      const id = slugOf(title);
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

export const caseStudies = () => ({ enforce: "pre", ...mdx({ remarkPlugins: [remarkGfm, headingsAndCode] }) });
