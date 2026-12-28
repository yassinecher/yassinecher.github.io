import { box, circle, group, panel } from "./kit.js";

/** One key for each door: sign-in with an account you already have. */
export default [
  group({ y: 1, size: 1.2 }, panel(0, 32, 0, circle(9.4, 18), 2.4, "ink", [circle(7, 18)]), group({ x: -4, y: 29, z: 1.6, roll: -20 }, panel(0, -5, 0, circle(6.6, 14), 3, "brass", [circle(2.8, 10)]), box(0, -30, 0, 4.2, 19.6, 3, "brass"), box(-4, -29, 0, 5, 3.6, 3, "brass"), box(-4, -22.6, 0, 5, 3.6, 3, "brass")), group({ x: 5, y: 29, z: 4.4, roll: 18 }, panel(0, -5, 0, circle(6.6, 14), 3, "clay", [circle(2.8, 10)]), box(0, -28, 0, 4.2, 17.6, 3, "clay"), box(4, -27, 0, 5, 3.6, 3, "clay"), box(4, -20.6, 0, 5, 3.6, 3, "clay"))),
];
