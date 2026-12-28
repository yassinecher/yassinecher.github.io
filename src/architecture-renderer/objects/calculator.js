import { box, group, panel, rounded } from "./kit.js";

/** An estimate. */
export default [
  group({ y: 1, z: 6, lean: -24 }, panel(0, 0, 0, rounded(33, 45, 3), 6, "ink"), box(0, 32, 3.4, 26, 9, 1, "glass"), ...[-9.6, -3.2, 3.2, 9.6].flatMap((x) => [4, 11, 18, 25].map((y) => box(x, y, 3.6, 5, 5, 1.6, x > 9 ? (y === 4 ? "clay" : "brass") : "cream")))),
];
