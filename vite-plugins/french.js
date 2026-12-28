import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { changeTexts, changeWriting } from "../src/i18n/texts.js";
import { typeset } from "../src/i18n/typeset.js";

// The French of a project: `fr.json` in its folder gives the French of each English sentence. The
// facts, the ids, the places on the drawing and the code are not written a second time.

const TITLES = join(resolve(dirname(fileURLToPath(import.meta.url)), ".."), "src/i18n/sections.fr.json");
const json = (file) => JSON.parse(readFileSync(file, "utf8"));

/** The files the French of a project is read from: a server that is running has to watch them. */
export const frenchFiles = (folder) => [join(folder, "fr.json"), TITLES];

/** `onMissing` hears of every sentence that has no French (scripts/check-projects.mjs), `onUse` of the others. */
export const frenchOf = (folder, { onMissing, onUse } = {}) => {
  const { texts, same } = json(join(folder, "fr.json"));
  const titles = json(TITLES);
  const from = (dictionary) => (english) => {
    onUse?.(english);
    if (english in dictionary) return typeset(dictionary[english]);
    if (!same.includes(english)) onMissing?.(english);
    return english;
  };
  return {
    /** project.json, architecture.json, challenges.json or decisions.json, with its texts in French */
    file: (name) => changeTexts(name, json(join(folder, `${name}.json`)), from(texts)),
    /** documentation.mdx in French */
    writing: () =>
      changeWriting(readFileSync(join(folder, "documentation.mdx"), "utf8"), from(texts), (title) => {
        if (!(title in titles)) onMissing?.(`## ${title}`);
        return typeset(titles[title] ?? title);
      }),
  };
};
