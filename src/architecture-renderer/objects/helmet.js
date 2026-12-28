import { circle, drum, profile, slab } from "./kit.js";

/** Safety on the building site. */
export default [
  slab(0, 0, 2, circle(22, 22, 0, 0, 20), 3, "brass"),
  drum(0, 3, 0, 17, 7, "brass", 16.4),
  drum(0, 10, 0, 16.4, 7, "brass", 13.4),
  drum(0, 17, 0, 13.4, 5, "brass", 7.4),
  drum(0, 22, 0, 7.4, 2, "brass", 2),
  ...[-6, 0, 6].map((x) => profile(x, 0, 0, [[-15.6, 9], [15.6, 9], [13, 18], [7, 24], [-7, 24], [-13, 18]], 2.6, "clay")),
];
