import { arc, box, profile } from "./kit.js";

/** Somebody's own mailbox. */
export default [
  box(2, 0, 0, 6, 16, 6, "wood"),
  profile(2, 16, 0, [[-10, 0], [10, 0], ...arc(0, 12, 10, 0, 180, 10)], 38, "brick"),
  profile(-17.6, 17, 0, [[-8.4, 0], [8.4, 0], ...arc(0, 11, 8.4, 0, 180, 10)], 1.6, "clay"),
  box(-19, 27, 0, 1.6, 3, 5, "cream"),
  box(6, 24, 10.6, 2.4, 16, 1.6, "brass"),
  box(10.4, 34, 10.6, 9, 6, 1.6, "brass"),
];
