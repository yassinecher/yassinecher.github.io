import { box, drum } from "./kit.js";

/** Seeing a country from above: a trip. */
export default [
  box(0, 0, 0, 12, 8, 12, "wood"),
  ...[-5, 5].flatMap((x) => [-5, 5].map((z) => box(x, 8, z, 1.2, 9, 1.2, "ink"))),
  drum(0, 16, 0, 6, 8, "brick", 15),
  drum(0, 24, 0, 15, 6, "cream", 18.6),
  drum(0, 30, 0, 18.6, 8, "clay", 18.6),
  drum(0, 38, 0, 18.6, 7, "cream", 13.6),
  drum(0, 45, 0, 13.6, 5, "brick", 3),
];
