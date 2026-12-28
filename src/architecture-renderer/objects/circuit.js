import { box, drum } from "./kit.js";

/** A board with a small processor: it reads the sensors. */
export default [
  box(0, 0, 0, 47, 3, 36, "pine"),
  ...[-13, -6, 1, 8].map((z) => box(0, 3, z, 40, 0.4, 1.4, "brass")),
  ...[-9, -3, 3].map((x) => box(x, 3, 0, 2, 2, 21, "sand")),
  box(-3, 3, -2, 17, 6, 16, "ink"),
  box(-3, 9, -2, 8, 0.6, 7, "sand"),
  box(-19, 3, 9, 12, 8, 11, "sand"),
  box(15, 3, -11, 10, 10, 8, "clay"),
  drum(16, 3, 2, 4.4, 12, "brass"),
  drum(16, 3, 13, 3, 6, "brick"),
  ...[2, 6, 10].map((x) => box(x, 3, 14, 2.6, 9, 2.6, "ink")),
];
