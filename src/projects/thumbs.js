// The drawings without words, for the pages that show many at once
const files = import.meta.glob("./*/architecture.json", { eager: true, query: "?thumb", import: "default" });

export const thumbs = Object.fromEntries(Object.entries(files).map(([path, thumb]) => [path.split("/")[1], thumb]));
