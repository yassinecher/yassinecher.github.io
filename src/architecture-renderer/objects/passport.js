import { box, circle, group, panel, rounded } from "./kit.js";

/** Says who somebody is, and another country believes it: sign-in by another company. */
export default [
  group({ x: 5, y: 1, z: -4, roll: -9 }, panel(0, 0, 0, rounded(29, 40, 3), 3, "sand")),
  group({ x: -3, z: 2, roll: 4 }, panel(0, 0, 0, rounded(30, 41, 3), 4, "plum"), box(0, 33, 2.4, 18, 3, 0.8, "brass"), panel(0, 19, 2.6, circle(8.5, 18), 1, "brass", [circle(6.6, 18)]), panel(0, 19, 2.6, circle(3, 12, 0, 0, 7.6), 1, "brass"), box(0, 5, 2.4, 14, 2.4, 0.8, "brass")),
];
