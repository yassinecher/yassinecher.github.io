import { arc, box, drum, panel } from "./kit.js";

/** Stops everything when two files disagree. */
const octagon = (r) => arc(0, 0, r, 22.5, 382.5, 8).slice(0, -1);
export default [
  drum(0, 0, 0, 13, 3.4, "wood"),
  drum(0, 3.4, 0, 2.2, 22, "sand"),
  panel(0, 31, 1, octagon(20), 3.4, "cream"),
  panel(0, 31, 3.2, octagon(16.8), 1.4, "brick"),
  box(0, 28.6, 4.4, 21, 5, 1.2, "cream"),
];
