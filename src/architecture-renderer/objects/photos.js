import { box, circle, group, panel } from "./kit.js";

/** Pictures. */
export default [
  group({ x: 8, y: 2, z: -6, roll: -14 }, box(0, 0, 0, 30, 34, 1.6, "sand")),
  group({ x: -9, y: 1, z: -3, roll: 10 }, box(0, 0, 0, 30, 34, 1.6, "cream")),
  box(0, 0, 2, 34, 37, 2, "cream"),
  box(0, 8, 3.2, 28, 25, 0.8, "glass"),
  panel(0, 8, 3.9, [[-14, 0], [14, 0], [14, 7], [8, 12], [3, 7], [-5, 17], [-14, 6]], 0.8, "pine"),
  panel(7, 27, 3.8, circle(3.4, 12), 0.8, "brass"),
];
