import { drum, panel, rod } from "./kit.js";

/** Something that takes off: a startup. */
export default [
  ...[-1, 1].map((s) => panel(s * 7, 3, 0, [[0, 0], [s * 7, 0], [s * 7, 5], [0, 16]], 2.4, "clay")),
  drum(0, 0, 0, 5, 4, "ink", 4),
  drum(0, 4, 0, 7, 12, "cream", 8.5),
  drum(0, 16, 0, 8.5, 12, "cream", 7.5),
  drum(0, 28, 0, 7.5, 16, "brick", 0),
  rod(0, 21, 8, 4, 2, "ink", "z"),
  rod(0, 21, 9, 2.8, 1.4, "glass", "z"),
  panel(0, 2, 9, [[-1.2, 0], [1.2, 0], [1.2, 12], [-1.2, 12]], 4, "clay"),
];
