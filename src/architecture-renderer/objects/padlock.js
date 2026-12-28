import { arc, panel, rod, rounded } from "./kit.js";

/** Closed, unless you know the word. */
export default [
  panel(0, 24, 0, [[-12, 0], [-12, 9], ...arc(0, 9, 12, 180, 0, 12), [12, 0], [7.4, 0], [7.4, 9], ...arc(0, 9, 7.4, 0, 180, 12), [-7.4, 0]], 5, "ink"),
  panel(0, 0, 0, rounded(36, 28, 4), 15, "brass"),
  rod(0, 16, 7.8, 4, 1.2, "ink", "z"),
  panel(0, 6, 7.8, [[-2.6, 0], [2.6, 0], [1.6, 9], [-1.6, 9]], 1.2, "ink"),
];
