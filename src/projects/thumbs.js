import { frenchThumbs } from "../i18n/language.js";

// The small drawings, for the pages that show many at once
const files = import.meta.glob("./*/architecture.json", { eager: true, query: "?thumb", import: "default" });

const thumbs = Object.fromEntries(Object.entries(files).map(([path, thumb]) => [path.split("/")[1], thumb]));
export const thumbOf = (folder) => (frenchThumbs() ?? thumbs)[folder];
