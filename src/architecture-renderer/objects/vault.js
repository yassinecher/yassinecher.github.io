import { box, circle, panel, rod } from "./kit.js";

/** A safe with its wheel: accounts, roles, permissions. */
export default [
  box(-13, 0, 0, 7, 4, 26, "ink"),
  box(13, 0, 0, 7, 4, 26, "ink"),
  box(0, 4, 0, 38, 36, 30, "pine"),
  panel(0, 8, 16, [[-14, 0], [14, 0], [14, 28], [-14, 28]], 3, "leaf"),
  rod(0, 22, 18.5, 9, 3, "cream", "z"),
  panel(0, 22, 21, [[-1.4, -7], [1.4, -7], [1.4, 7], [-1.4, 7]], 2, "brass"),
  panel(0, 22, 21, [[-7, -1.4], [7, -1.4], [7, 1.4], [-7, 1.4]], 2, "brass"),
  panel(0, 22, 22.5, circle(3, 12), 2, "brick"),
];
