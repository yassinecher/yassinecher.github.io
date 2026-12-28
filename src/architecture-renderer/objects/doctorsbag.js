import { arc, box, panel, profile, rod } from "./kit.js";

/** Doctors, their specialities and their hours. */
export default [
  profile(0, 0, 0, [[-13, 0], [13, 0], [13, 18], [4, 30], [-4, 30], [-13, 18]], 44, "clay"),
  box(0, 29, 0, 34, 4, 9, "ink"),
  panel(0, 33, 0, [...arc(0, 0, 10, 0, 180, 8), ...arc(0, 0, 7.2, 180, 0, 8)], 3.4, "ink"),
  rod(0, 10, 13.4, 8, 1.4, "cream", "z"),
  box(0, 5, 14.6, 3.6, 10, 1, "pine"),
  box(0, 8.2, 14.6, 10, 3.6, 1, "pine"),
  ...[-14, 14].map((x) => box(x, 26, 5, 5, 6, 4, "brass")),
];
