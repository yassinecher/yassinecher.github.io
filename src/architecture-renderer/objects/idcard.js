import { arc, box, circle, panel, rounded } from "./kit.js";

/** A name and a face: an account. */
export default [
  box(0, 40, 0, 3, 8, 1.6, "brick"),
  panel(0, 0, 0, rounded(32, 42, 3.5), 3, "cream"),
  box(0, 36.5, 1.8, 9, 2.4, 0.8, "ink"),
  box(0, 14, 2, 20, 20, 1, "rose"),
  panel(0, 14, 2.9, [[-8, 0], [8, 0], ...arc(0, 2, 8, 0, 180, 8, 6)], 1, "clay"),
  panel(0, 26.5, 2.9, circle(4.6, 14), 1, "sand"),
  box(0, 8.4, 2, 20, 2.6, 0.8, "ink"),
  box(-3, 4, 2, 14, 2.2, 0.8, "sand"),
];
