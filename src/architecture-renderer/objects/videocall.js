import { arc, box, circle, panel, rod } from "./kit.js";

/** Two people who see each other from far away. */
export default [
  box(0, 0, 0, 24, 3, 15, "wood"),
  box(0, 3, 0, 6, 6, 5, "ink"),
  box(0, 9, 0, 47, 33, 5, "ink"),
  box(0, 12, 2.9, 41, 27, 1, "glass"),
  panel(-6, 12, 4, [[-11, 0], [11, 0], ...arc(0, 3, 11, 0, 180, 8, 8)], 1.4, "clay"),
  panel(-6, 30, 4, circle(6.4, 14), 1.8, "sand"),
  box(14, 14, 4, 10, 9, 1.4, "cream"),
  panel(14, 14, 5, [[-4, 0], [4, 0], ...arc(0, 1, 4, 0, 180, 6, 3)], 1, "leaf"),
  panel(14, 20, 5, circle(2.2, 10), 1, "sand"),
  box(0, 42, 0, 9, 4.4, 5, "ink"),
  rod(0, 44.2, 3, 1.6, 1, "brick", "z"),
];
