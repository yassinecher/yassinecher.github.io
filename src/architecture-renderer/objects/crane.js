import { box } from "./kit.js";

/** A building site, and everything it takes. */
export default [
  box(8, 0, 0, 22, 4, 22, "ink"),
  box(8, 4, 0, 7, 34, 7, "brass"),
  ...[8, 16, 24, 32].map((y) => box(8, y, 3.8, 7.4, 2, 1, "clay")),
  ...[8, 16, 24, 32].map((y) => box(4.2, y, 0, 1, 2, 7.4, "clay")),
  box(8, 38, 0, 10, 8, 10, "clay"),
  box(5, 40, 5.4, 4, 4, 1, "glass"),
  box(-4, 46, 0, 46, 4, 5, "brass"),
  box(16, 38, 0, 6, 8, 8, "ink"),
  box(-20, 24, 0, 1.4, 22, 1.4, "ink"),
  box(-20, 12, 0, 12, 12, 12, "brick"),
  box(-20, 12, 0, 12.6, 3, 12.6, "sand"),
];
