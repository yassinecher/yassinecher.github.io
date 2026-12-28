import { box, drum, group, slab } from "./kit.js";

/** A school. */
export default [
  drum(0, 0, 0, 14.4, 16, "plum", 13.6),
  drum(0, 0, 0, 14.8, 3.4, "brass"),
  slab(0, 16, 0, [[-25, 0], [0, -25], [25, 0], [0, 25]], 3.4, "ink"),
  drum(0, 19.4, 0, 2.6, 2, "brass"),
  group({ x: -6.4, y: 19.4, z: 6.4, turn: 45 }, box(0, 0, 0, 18, 1.4, 1.8, "brass")),
  box(-13.4, 5, 13.4, 2, 15.4, 2, "brass"),
  drum(-13.4, 0, 13.4, 3.4, 6, "clay", 1.6),
];
