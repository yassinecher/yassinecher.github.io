import { box } from "./kit.js";

/** What is in stock, and what is running out. */
export default [
  ...[-10, 0, 10].map((z) => box(0, 0, z, 46, 3, 5, "wood")),
  ...[-18, -9, 0, 9, 18].map((x) => box(x, 3, 0, 7, 2, 28, "sand")),
  box(-10, 5, 0, 19, 17, 20, "clay"),
  box(11, 5, 0, 19, 17, 20, "wood"),
  box(-2, 22, 0, 20, 17, 19, "sand"),
  ...[[-10, 5, 10.4], [11, 5, 10.4], [-2, 22, 9.9]].map(([x, y, z]) => box(x, y, z, 4, 17, 0.8, "cream")),
];
