import { box, group } from "./kit.js";

/** A page to read, or a log to write in. */
export default [
  box(0, 0, 0, 48, 2.4, 34, "brick"),
  group({ x: 0, y: 2.4, roll: 6 }, box(11.4, 0, 0, 22, 4, 31, "cream"), ...[-9, -3, 3, 9].map((z) => box(11.4, 4, z, 15, 0.6, 2.4, "sand"))),
  group({ x: 0, y: 2.4, roll: -6 }, box(-11.4, 0, 0, 22, 4, 31, "cream"), ...[-9, -3, 3].map((z) => box(-11.4, 4, z, 15, 0.6, 2.4, "sand")), box(-14, 4, 9, 9, 0.6, 5, "leaf")),
  group({ x: 6, y: 9, z: 6, turn: 30, roll: 38 }, box(0, 0, 0, 3, 28, 3, "clay"), box(0, -5, 0, 1.6, 5, 1.6, "ink")),
];
