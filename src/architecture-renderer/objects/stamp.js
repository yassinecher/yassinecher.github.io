import { box, drum, panel } from "./kit.js";

/** An administrator who says yes or no. */
export default [
  box(3, 0, 2, 40, 2, 32, "cream"),
  panel(0, 0, 0, [[0, 0], [1, 0], [1, 1], [0, 1]], 1, "cream"),
  ...[-6, -1].map((z) => box(12, 2, z + 6, 16, 0.6, 2.4, "sand")),
  box(-3, 2, 0, 30, 6, 18, "brick"),
  box(-3, 8, 0, 26, 5, 15, "ink"),
  drum(-3, 13, 0, 5, 14, "wood", 4),
  drum(-3, 27, 0, 6, 5, "wood", 9),
  drum(-3, 32, 0, 9, 5, "wood", 5),
];
