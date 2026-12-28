import { box, profile } from "./kit.js";

/** The first page: come in. */
export default [
  box(0, 0, 0, 48, 3, 38, "leaf"),
  box(0, 3, 0, 35, 19, 26, "cream"),
  box(11, 26, -6, 6, 18, 6, "brick"),
  profile(0, 22, 0, [[-18, 0], [18, 0], [0, 18]], 41, "clay"),
  box(8, 3, 13.4, 9, 14, 1, "brick"),
  box(-7, 8, 13.4, 11, 9, 1, "brass"),
  box(-7, 8, 14, 1.4, 9, 1, "ink"),
];
