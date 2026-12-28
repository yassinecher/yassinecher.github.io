import { box } from "./kit.js";

/** A company in its building. */
export default [
  box(0, 0, 0, 46, 3, 30, "sand"),
  box(13, 3, -2, 18, 22, 20, "sand"),
  ...[9, 17].flatMap((x) => [8, 16].map((y) => box(x, y, 8.4, 5, 5, 1, "glass"))),
  box(-7, 3, 0, 24, 42, 22, "clay"),
  box(-7, 45, 0, 26, 3, 24, "ink"),
  ...[-13.6, -7, -0.4].flatMap((x) => [16, 25, 34].map((y) => box(x, y, 11.4, 4.6, 6, 1, "cream"))),
  box(-7, 3, 11.4, 8, 10, 1, "ink"),
  ...[-6, 0, 6].flatMap((z) => [16, 25, 34].map((y) => box(-19.4, y, z, 1, 6, 4, "cream"))),
];
