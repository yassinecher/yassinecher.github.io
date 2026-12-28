import { box, panel, rod, rounded } from "./kit.js";

/** A machine built part by part. */
export default [
  box(0, 0, 0, 24, 3, 34, "ink"),
  box(0, 3, 0, 25, 45, 36, "plum"),
  panel(0, 7, 18.4, rounded(19, 37, 2), 1.4, "ink"),
  ...[15.6, 34.4].flatMap((y) => [rod(0, y, 19.4, 7.4, 1.4, "clay", "z"), rod(0, y, 20.2, 5.4, 1, "ink", "z"), rod(0, y, 20.8, 2, 1, "brass", "z")]),
  box(-12.8, 9, 0, 1, 33, 27, "glass"),
  box(-13.6, 14, 3, 1, 5, 17, "clay"),
  box(-13.6, 24, -4, 1, 12, 12, "leaf"),
  box(-13.6, 24, 8, 1, 14, 2.4, "brass"),
  box(-13.6, 24, 11.6, 1, 14, 2.4, "brass"),
];
