import { box, drum, group, panel, rod } from "./kit.js";

/** Wakes up at a fixed time and does its job. */
export default [
  ...[-1, 1].flatMap((s) => [group({ x: s * 9, y: 0, roll: s * 24 }, box(0, 0, 0, 3.4, 9, 4, "ink")), group({ x: s * 11, y: 33, roll: s * -34 }, drum(0, 0, 0, 7.4, 3, "brass", 5.6), drum(0, 3, 0, 5.6, 3, "brass", 1.6))]),
  rod(0, 22, 0, 17, 10, "brick", "z"),
  rod(0, 22, 5.4, 13.6, 1.4, "cream", "z"),
  panel(0, 22, 6.6, [[-1.2, -2], [1.2, -2], [1.2, 9.4], [-1.2, 9.4]], 1, "ink"),
  panel(0, 22, 6.6, [[-2, -1.2], [7.4, -1.2], [7.4, 1.2], [-2, 1.2]], 1, "ink"),
  box(0, 38.4, 0, 3, 5, 3, "ink"),
];
