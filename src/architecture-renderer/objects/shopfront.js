import { box, profile } from "./kit.js";

/** A shop, with its window and its awning. */
export default [
  box(0, 0, 0, 46, 3, 26, "wood"),
  box(0, 3, -2, 42, 34, 18, "cream"),
  box(-9, 6, 7.4, 20, 15, 1, "glass"),
  box(12, 3, 7.4, 11, 19, 1, "clay"),
  box(9.6, 11, 8.2, 1.6, 3, 1, "brass"),
  ...[-18, -10.8, -3.6, 3.6, 10.8, 18].map((x, i) => profile(x, 22, 6.4, [[0, 0], [10, 0], [10, 2], [0, 9]], 7.2, i % 2 ? "cream" : "brick")),
  box(0, 33, 7.6, 30, 6, 1.6, "ink"),
  box(0, 35, 8.6, 22, 2, 0.8, "brass"),
];
