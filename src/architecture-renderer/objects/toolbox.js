import { arc, box, group, panel } from "./kit.js";

/** The tools of a trade. */
export default [
  box(0, 0, 0, 46, 17, 24, "brick"),
  box(0, 17, 0, 47, 3, 25, "ink"),
  group({ x: -11, y: 18, z: -2, roll: 10 }, box(0, 0, 0, 3.4, 21, 3.4, "wood"), box(-2, 21, 0, 14, 6, 6, "ink")),
  group({ x: 10, y: 18, z: -2, roll: -12 }, box(0, 0, 0, 5, 22, 2, "brass"), panel(0, 28, 0, [...arc(0, 0, 7.4, 125, 415, 14), ...arc(0, 0, 3.4, 415, 125, 10)], 2, "brass")),
  panel(0, 20, 6, [[-15, 0], [-11, 0], [-11, 7], [11, 7], [11, 0], [15, 0], [15, 11], [-15, 11]], 3.4, "wood"),
  ...[-14, 14].map((x) => box(x, 11, 12.4, 5, 8, 1.4, "brass")),
];
