import { ball, box, drum, group } from "./kit.js";

/** A branch of code: Git. */
export default [
  box(0, 0, 0, 34, 3, 18, "wood"),
  drum(-9, 3, 0, 2.2, 38, "ink"),
  group({ x: -9, y: 15, roll: -52 }, drum(0, 0, 0, 2.2, 23, "ink")),
  drum(9.6, 29, 0, 2.2, 8, "ink"),
  ball(-9, 9, 0, 5.6, "clay"),
  ball(-9, 43, 0, 5.6, "clay"),
  ball(9.6, 38, 0, 6.6, "brass"),
];
