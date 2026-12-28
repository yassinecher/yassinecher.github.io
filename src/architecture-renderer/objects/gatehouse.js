import { arc, box, drum, panel } from "./kit.js";

/** One gate in the wall: everything that comes from outside passes here. */
const gate = [[-8, 0], [8, 0], ...arc(0, 14, 8, 0, 180, 8)];
export default [
  panel(0, 0, 0, [[-15, 0], [15, 0], [15, 30], [-15, 30]], 14, "sand", [gate]),
  box(0, 30, 0, 32, 3, 17, "brick"),
  ...[-12, 0, 12].map((x) => box(x, 33, 0, 6, 5, 14, "sand")),
  drum(-19, 0, 1, 7, 34, "clay"),
  drum(-19, 34, 1, 8.5, 12, "brick", 0),
  drum(19, 0, 1, 7, 34, "clay"),
  drum(19, 34, 1, 8.5, 12, "brick", 0),
];
