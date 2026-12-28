import { ready } from "./language.js";
import dictionary from "./interface.fr.json";

// All that a French page needs before it is drawn, in one download that English pages never make
// (App.jsx, prepare). The long texts of a project come with its page, as in English.

const byFolder = (modules) => Object.fromEntries(Object.entries(modules).map(([path, value]) => [path.split("/").at(-2), value]));

export const words = ready(dictionary);
export const cards = byFolder(import.meta.glob("../projects/*/project.json", { eager: true, query: "?fr-card", import: "default" }));
export const thumbs = byFolder(import.meta.glob("../projects/*/architecture.json", { eager: true, query: "?fr-thumb", import: "default" }));
