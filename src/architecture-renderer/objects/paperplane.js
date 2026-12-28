import { drum, group, panel, slab } from "./kit.js";

/** Your message, on its way. */
export default [
  drum(6, 0, 2, 11, 3, "wood"),
  drum(6, 3, 2, 1.6, 22, "ink"),
  group({ x: 0, y: 28, z: 0, roll: -16, turn: 12 }, panel(2, -9, 0, [[-26, 9], [17, 9], [12, -2]], 2, "sand"), slab(0, 0, 0, [[-25, 0], [22, -19], [17, -1.4], [-20, 0]], 1.6, "cream"), slab(0, 0, 0, [[-25, 0], [22, 19], [17, 1.4], [-20, 0]], 1.6, "cream")),
];
