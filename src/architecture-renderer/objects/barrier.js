import { ball, box, rod } from "./kit.js";

/** Stops, reads the pass, opens: every request is checked here. */
export default [
  box(12, 0, 0, 18, 4, 18, "ink"),
  box(14, 4, 0, 11, 26, 12, "clay"),
  box(14, 30, 0, 13, 3, 14, "cream"),
  rod(14, 20, 7, 3.4, 2, "ink", "z"),
  ball(14, 37, 0, 4, "brass"),
  ...[0, 1, 2, 3, 4].map((i) => box(6 - i * 7, 18, 8.6, 7, 5, 3, i % 2 ? "cream" : "brick")),
  box(-25, 0, 8.6, 4, 17, 4, "ink"),
  box(-25, 17, 8.6, 6, 2, 6, "ink"),
];
