import { drum, panel } from "./kit.js";

/** Tells every service where the others are: the registry. */
export default [
  drum(0, 0, 0, 13, 3, "wood"),
  drum(0, 3, 0, 2, 45, "ink"),
  panel(0, 34, 2.4, [[-20, 5], [-14, 0], [12, 0], [12, 10], [-14, 10]], 2.4, "clay"),
  panel(0, 22, 2.4, [[20, 5], [14, 0], [-12, 0], [-12, 10], [14, 10]], 2.4, "brass"),
  panel(0, 10, 2.4, [[-17, 5], [-11, 0], [10, 0], [10, 10], [-11, 10]], 2.4, "leaf"),
];
