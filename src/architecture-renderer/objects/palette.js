import { box, circle, group, panel, rod } from "./kit.js";

/** Where designs are made. */
export default [
  group({ y: 1, lean: -12 }, panel(0, 22, 0, circle(24, 22, 0, 0, 20), 3, "sand", [circle(4, 12, 9, -9)]), ...[[-14, 6, "brick"], [-5, 12, "brass"], [7, 11, "leaf"], [15, 3, "plum"], [-14, -6, "glass"]].map(([x, y, c]) => rod(x, 22 + y, 2, 4, 2, c, "z")), group({ x: 14, y: 5, z: 4, roll: 34 }, box(0, 0, 0, 2.6, 30, 2.6, "wood"), box(0, 30, 0, 3.6, 5, 3.6, "ink"))),
];
