import { arc, box, panel, rod } from "./kit.js";

/** One operator for every call to an AI: picks the line, counts, and hides the names. */
export default [
  box(0, 0, 3, 46, 12, 22, "wood"),
  box(0, 12, 8, 40, 1.4, 10, "sand"),
  box(0, 12, -5, 46, 34, 7, "wood"),
  box(0, 16, -1, 38, 26, 1.4, "ink"),
  ...[-13, -4.4, 4.4, 13].flatMap((x, i) => [20, 28, 36].map((y, j) => rod(x, y, 0.4, 2.4, 1.6, (i + j) % 3 ? "sand" : "brass", "z"))),
  panel(-4.4, 14, 4, [...arc(-4.4, 14, 9, 180, 0, 10), ...arc(-4.4, 14, 7, 0, 180, 10)], 1.6, "clay"),
  panel(10, 14, 4.4, [...arc(-2, 6, 9, 180, 0, 10), ...arc(-2, 6, 7, 0, 180, 10)], 1.6, "leaf"),
];
