import { box, group } from "./kit.js";

/** A long list on paper: a file with thousands of lines. */
export default [
  box(0, 0, 0, 34, 7, 42, "sand"),
  group({ y: 7, turn: 7 }, box(0, 0, 0, 34, 7, 42, "cream")),
  group({ y: 14, turn: -5 }, box(0, 0, 0, 34, 7, 42, "rose")),
  group({ y: 21, turn: 3 }, box(0, 0, 0, 34, 7, 42, "sand")),
  group({ y: 28, turn: -8 }, box(0, 0, 0, 34, 3, 42, "cream"), ...[-15, -10, -5, 0, 5, 10].map((z) => box(-3, 3, z, 22, 0.5, 2.2, "ink")), box(12, 3, -13, 5, 1.4, 12, "clay")),
];
