import { box } from "./kit.js";

/** A place to stay. */
export default [
  box(0, 0, 0, 48, 6, 28, "wood"),
  box(23, 0, 0, 4, 27, 29, "wood"),
  box(-23, 0, 0, 4, 14, 29, "wood"),
  box(0, 6, 0, 42, 8, 26, "cream"),
  box(-6, 8, 0, 30, 8, 27.4, "clay"),
  box(8, 14.6, 0, 5, 2, 27.4, "sand"),
  ...[-6.4, 6.4].map((z) => box(16, 14, z, 9, 5, 11, "cream")),
];
