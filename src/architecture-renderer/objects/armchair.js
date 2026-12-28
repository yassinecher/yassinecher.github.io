import { box } from "./kit.js";

/** Sit down and talk: it listens until enough was said. */
export default [
  ...[-15, 15].flatMap((x) => [-12, 12].map((z) => box(x, 0, z, 4, 4, 4, "ink"))),
  box(0, 4, -11, 40, 38, 10, "clay"),
  box(0, 4, 3, 26, 11, 22, "clay"),
  box(0, 15, 3, 25, 6, 22, "rose"),
  ...[-17, 17].map((x) => box(x, 4, 3, 9, 21, 24, "clay")),
];
