import { arc, box, circle, panel, rod } from "./kit.js";

/** The coach. */
export default [
  panel(4, 15, 0, [...arc(0, 0, 14, -210, 90, 18), [-26, 14], [-26, 5], [-12, 5]], 15, "brass"),
  rod(4, 15, 7.8, 6, 1.4, "ink", "z"),
  rod(4, 15, 8.4, 3.4, 1.4, "sand", "z"),
  box(-14, 28, 0, 5, 2, 11, "ink"),
  panel(20, 20, 0, circle(5, 14), 2.6, "ink", [circle(3, 12)]),
  box(4, 0, 0, 22, 2.4, 18, "wood"),
];
