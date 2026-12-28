import { box, profile } from "./kit.js";

/** Turns a cart into an order. */
export default [
  box(0, 0, 0, 44, 12, 30, "wood"),
  box(0, 3, 15.2, 38, 6, 1.4, "sand"),
  box(0, 5, 16.2, 8, 2, 1.2, "ink"),
  profile(3, 12, -1, [[-13, 0], [13, 0], [13, 4], [-1, 17], [-13, 17]], 34, "clay"),
  ...[-6, 1, 8, 15].flatMap((x) => [0, 1, 2].map((r) => box(x, 15 + r * 3.6, 10.4 - r * 4, 4.6, 3, 3, "cream"))),
  box(3, 29, -8, 24, 11, 5, "ink"),
  box(3, 31, -5.2, 19, 7, 0.8, "glass"),
  box(-15.6, 12, -6, 7, 19, 1.4, "cream"),
];
