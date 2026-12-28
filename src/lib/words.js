import { technologies } from "../data/technologies.js";

const names = new Set(Object.values(technologies).map((name) => name.split(" ")[0]));

/**
 * A label used inside a sentence: "Only developer" becomes "only developer". Names and
 * abbreviations stay as they are: "HTTP request", "IoT developer", "Doctrine".
 */
export const inside = (label) => label.replace(/^[A-Z][a-z-]*(?=[\s,.:]|$)/, (word) => (names.has(word) ? word : word.toLowerCase()));

/** A number and its unit stay on one line: "13 s". */
export const withUnits = (text) => text.replace(/(\d) (?=(?:s|ms|min|kB|MB|GB)\b)/g, "$1\u00a0");

/** So do a technology and its version: "Java 21". */
export const withVersion = ({ label }) => label.replace(/ (?=\d)/g, "\u00a0");

/** Small numbers in full at the start of a sentence: "Five of its parts". */
export const inWords = (n) => ["None", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"][n] ?? String(n);
