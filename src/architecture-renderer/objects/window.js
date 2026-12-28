import { box } from "./kit.js";

/** A page in a browser: a web application. */
export default [
  box(0, 0, 0, 24, 3, 14, "wood"),
  box(0, 3, 0, 46, 36, 5, "cream"),
  box(0, 31, 2.8, 46, 8, 1.2, "clay"),
  ...[-19, -14.5, -10].map((x) => box(x, 33.6, 3.6, 2.6, 2.6, 0.8, "cream")),
  box(-13, 9, 2.9, 14, 18, 0.9, "rose"),
  box(9, 23, 2.9, 22, 4, 0.9, "ink"),
  box(7, 17, 2.9, 18, 2.6, 0.9, "sand"),
  box(9, 12.4, 2.9, 22, 2.6, 0.9, "sand"),
  box(3, 6, 2.9, 10, 3.6, 0.9, "brass"),
];
