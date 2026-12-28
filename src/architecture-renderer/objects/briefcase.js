import { arc, box, panel } from "./kit.js";

/** A career. */
export default [
  panel(0, 26, 0, [...arc(0, 0, 9, 0, 180, 8), ...arc(0, 0, 6, 180, 0, 8)], 3, "ink"),
  box(0, 0, 0, 46, 28, 15, "wood"),
  box(0, 14, 0, 47, 4, 16, "clay"),
  ...[-13, 13].map((x) => box(x, 12, 8.4, 5, 8, 1.4, "brass")),
];
