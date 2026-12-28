import { box, panel, rod, rounded } from "./kit.js";

/** Measures something in a room. */
export default [
  box(0, 0, 0, 24, 4, 16, "wood"),
  panel(0, 4, 0, rounded(20, 48, 9.8), 7, "cream"),
  box(-1, 18, 4, 4.6, 27, 1.4, "sand"),
  box(-1, 18, 5, 3, 17, 1.4, "brick"),
  rod(-1, 14, 4.8, 6, 3, "brick", "z"),
  ...[24, 29, 34, 39].map((y, i) => box(6, y, 4, i % 2 ? 3.4 : 5, 1.6, 1, "ink")),
];
