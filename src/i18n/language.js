import { typeset } from "./typeset.js";

// The site in two languages. The address says which one: /projects is in English, /fr/projects in
// French, and a page stays in its language until it is left (the switch in the menu opens another
// document). English is written in the code, French is looked up by the English words
// (interface.fr.json here, fr.json in the folder of each project). So an English page downloads
// nothing more, and `npm run check` finds what was not translated.

export const LANGUAGES = {
  en: { name: "English", root: "" },
  fr: { name: "Français", root: "/fr" },
};

let now = "en";
let words = null; // English → French, while the page is in French
let pictures = null; // the small drawings, which have words in them too
const missing = new Set();

export const language = () => now;
/** Called before anything is drawn (App.jsx, prepare). */
export const speak = (code, french) => {
  now = code;
  words = code === "en" ? null : french.words;
  pictures = code === "en" ? null : french.thumbs;
};
export const frenchThumbs = () => pictures;
/** What was asked for and has no French: the build stops on it (vite-plugins/pages.js). */
export const notTranslated = () => [...missing];

/** The French of a dictionary, ready to print. */
export const ready = (dictionary) => Object.fromEntries(Object.entries(dictionary).map(([english, french]) => [english, typeset(french)]));

const look = (text) => {
  if (!words) return text;
  if (!(text in words)) missing.add(text);
  return words[text] ?? text;
};
const HOLE = /\{(\w+)\}/;
/** Words of the interface: t("{n} projects", { n: 15 }). Only while something is drawn: a constant of
 *  a file is made once, before the language is known. There, mark the words with `msg`. */
export const t = (text, values = {}) => look(text).replace(new RegExp(HOLE, "g"), (hole, name) => values[name] ?? hole);
/** The same when a value is an element: gives a list for React. */
export const rich = (text, values) => look(text).split(HOLE).map((piece, i) => (i % 2 ? values[piece] : piece));
/** Words that will be given to `t` later. It does nothing: the check looks for it. */
export const msg = (text) => text;
/** A name that may have a French one ("Language models"), or not ("React"). */
export const named = (name) => words?.[name] ?? name;

export const digits = (n) => n.toLocaleString(now === "fr" ? "fr-FR" : "en-US");

export const languageAt = (path) => (/^\/fr(\/|$)/.test(path) ? "fr" : "en");
/** "/fr/projects" → "/projects", the address that the pages know */
export const bare = (path) => (languageAt(path) === "fr" ? path.slice(3) || "/" : path);
/** "/projects" → "/fr/projects" */
export const inLanguage = (path, code = now) => (code === "en" ? path : LANGUAGES[code].root + (path === "/" ? "" : path));
