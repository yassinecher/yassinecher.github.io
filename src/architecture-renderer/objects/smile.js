import { arc, box, circle, panel, rod } from "./kit.js";

/** How you feel today. */
export default [
  box(0, 0, 0, 24, 4, 15, "wood"),
  rod(0, 25.6, 0, 22.4, 9, "brass", "z"),
  ...[-7.6, 7.6].map((x) => panel(x, 31, 5, circle(2.8, 10, 0, 0, 4.2), 1.2, "ink")),
  panel(0, 24, 5, [...arc(0, 0, 13, 180, 360, 12), ...arc(0, 0, 13, 0, -180, 12, 3.4)], 1.2, "brick"),
];
