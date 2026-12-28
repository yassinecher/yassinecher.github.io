import { box } from "./kit.js";

/** One drawing, seen flat, standing up, or as a list. */
export default [
  box(0, 0, 0, 48, 1.8, 42, "cream"),
  ...[[-9, 16, 24, 1.4], [3, 9.6, 1.4, 13]].map(([x, z, w, d]) => box(x, 1.8, z, w, 0.5, d, "clay")),
  box(-17, 1.8, 9.4, 9, 7, 9, "brass"),
  box(3, 1.8, -7, 22, 20, 20, "clay"),
  box(-15, 1.8, -10, 9, 13, 11, "leaf"),
  box(3, 21.8, -7, 11, 12, 10, "sand"),
  box(16.4, 1.8, 12, 10, 10, 10, "plum"),
];
