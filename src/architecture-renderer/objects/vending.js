import { box } from "./kit.js";

/** Ask, and it gives: five computers for one request. */
export default [
  box(0, 0, 0, 34, 3, 24, "ink"),
  box(0, 3, 0, 38, 47, 26, "brick"),
  box(-5, 18, 13.2, 23, 29, 1, "ink"),
  ...[19.4, 29, 38.6].flatMap((y, r) => [-12, -5, 2].map((x, c) => box(x, y, 14, 5.4, 6.6, 1.2, ["brass", "glass", "leaf", "clay", "cream"][(r * 3 + c) % 5]))),
  box(-5, 7, 13.2, 23, 7, 1.4, "sand"),
  box(13, 32, 13.4, 7.6, 12, 1.4, "cream"),
  box(13, 20, 13.4, 5, 7, 1.4, "brass"),
];
