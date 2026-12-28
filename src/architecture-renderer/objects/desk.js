import { box } from "./kit.js";

/** The desk of the people who run the site: a back office. */
export default [
  ...[-19, 19].map((x) => box(x, 0, 0, 5, 16, 20, "wood")),
  box(0, 16, 0, 48, 3, 24, "wood"),
  box(8, 19, -5, 10, 3, 7, "ink"),
  box(8, 21, -5, 28, 21, 3, "ink"),
  box(8, 23.5, -3.2, 24, 16, 0.8, "glass"),
  box(1, 25, -2.6, 4, 6, 0.6, "clay"),
  box(7, 25, -2.6, 4, 11, 0.6, "clay"),
  box(13, 25, -2.6, 4, 8, 0.6, "clay"),
  box(9, 19, 6, 16, 1.4, 6, "sand"),
  box(-14, 19, 0, 11, 2, 14, "cream"),
  box(-13, 21, 0, 11, 2, 14, "rose"),
  box(-14, 23, 1, 11, 2, 14, "cream"),
];
