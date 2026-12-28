import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

// The words of the interface, as they are written in the code: t("…"), msg("…"), rich("…").
// Each one has its French in src/i18n/interface.fr.json (scripts/check-projects.mjs).

const SRC = fileURLToPath(new URL("../src/", import.meta.url));
const SAID = /(?<![\w.])(?:t|say|msg|rich)\(\s*("(?:[^"\\]|\\.)*")/g;

/** Map: words → the files that say them. */
export const interfaceWords = () => {
  const found = new Map();
  for (const name of readdirSync(SRC, { recursive: true })) {
    if (!/\.jsx?$/.test(name) || /^i18n[\\/]/.test(name)) continue;
    for (const [, literal] of readFileSync(join(SRC, name), "utf8").matchAll(SAID)) {
      const words = JSON.parse(literal);
      found.set(words, [...(found.get(words) ?? []), name.replaceAll("\\", "/")]);
    }
  }
  return found;
};
