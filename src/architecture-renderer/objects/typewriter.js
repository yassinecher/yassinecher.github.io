import { box, profile, rod } from "./kit.js";

/** Writes sentences: a language model. */
export default [
  profile(0, 0, 2, [[-14, 0], [18, 0], [18, 5], [4, 14], [-14, 14]], 42, "pine"),
  ...[0, 1, 2].flatMap((r) => [-14, -7, 0, 7, 14].map((x) => box(x, 6.4 + r * 3, 16.6 - r * 4.4, 4.4, 3, 2.6, "cream"))),
  box(0, 14, -5, 38, 5, 12, "pine"),
  rod(0, 21, -6, 4, 44, "ink"),
  rod(-24, 21, -6, 3, 3, "brass"),
  box(0, 20, -9, 28, 24, 1.4, "cream"),
  ...[[37, 18], [32, 21], [27, 14]].map(([y, w]) => box(-10.5 + w / 2, y, -8, w, 2, 0.6, "ink")),
];
