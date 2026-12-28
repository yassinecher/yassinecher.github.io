import { arc, box, panel, star } from "./kit.js";

/** Something to buy. */
export default [
  ...[-3, 5].map((z) => panel(0, 31, z, [...arc(0, 0, 9, 0, 180, 10, 12), ...arc(0, 0, 7, 180, 0, 10, 10)], 1.6, "ink")),
  box(0, 0, 1, 36, 32, 18, "rose"),
  box(0, 26, 1, 37, 6, 19, "clay"),
  panel(0, 14, 10.4, star(5, 8, 3.4), 1.2, "cream"),
];
