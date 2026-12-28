import { arc, box, panel, rod } from "./kit.js";

/** Listens, and writes down what it hears. */
export default [
  panel(0, 18, 0, [...arc(0, 0, 21, 0, 180, 16, 25), ...arc(0, 0, 17, 180, 0, 16, 21)], 6, "plum"),
  ...[-1, 1].flatMap((s) => [rod(s * 17, 14, 0, 11, 8, "clay"), rod(s * 12.4, 14, 0, 9, 3, "ink"), rod(s * 21.6, 14, 0, 5, 1.6, "brass")]),
  box(0, 0, 0, 26, 3, 18, "wood"),
];
