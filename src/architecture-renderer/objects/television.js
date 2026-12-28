import { box, group, panel, rod, rounded } from "./kit.js";

/** What the screens of the room show. */
export default [
  ...[-15, 15].map((x) => box(x, 0, 0, 4, 5, 14, "ink")),
  box(0, 5, 0, 46, 31, 22, "wood"),
  box(-6, 8.4, 11.2, 29, 24, 1, "ink"),
  panel(-6, 10, 12, rounded(25, 21, 3), 1.2, "glass"),
  panel(-6, 10.6, 13, [[-10, 2], [-10, 6], [-3, 12], [2, 7], [7, 15], [10, 12], [10, 2]], 0.8, "leaf"),
  ...[27, 19].map((y) => rod(15.6, y, 11.8, 3, 2, "brass", "z")),
  ...[14.6, 11.4].map((y) => box(15.6, y, 11.4, 7, 1.4, 1, "ink")),
  ...[-1, 1].map((s) => group({ x: s * 2, y: 36, z: -2, roll: s * -32 }, box(0, 0, 0, 1.6, 17, 1.6, "ink"))),
];
