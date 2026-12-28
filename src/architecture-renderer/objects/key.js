import { box, circle, panel } from "./kit.js";

/** The key of the house. */
export default [
  box(0, 0, 0, 24, 4, 16, "wood"),
  panel(0, 34, 0, circle(12, 18), 5, "brass", [circle(5.6, 14)]),
  box(0, 4, 0, 6, 19, 5, "brass"),
  box(7, 5, 0, 8, 5, 5, "brass"),
  box(6, 13, 0, 6, 4, 5, "brass"),
];
