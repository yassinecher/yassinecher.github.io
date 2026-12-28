import { box, panel } from "./kit.js";

/** One beam in, every colour out: it takes a thing apart. */
export default [
  box(0, 0, 0, 46, 3, 20, "wood"),
  panel(0, 3, 0, [[-19, 0], [19, 0], [0, 33]], 12, "glass"),
  panel(0, 3, 6.4, [[-24, 9], [-9.6, 16.4], [-10.6, 14.4], [-24, 6]], 1.2, "cream"),
  ...["brick", "clay", "brass", "leaf", "plum"].map((c, i) => panel(0, 3, 6.4, [[8.4, 18.6 - i * 1.6], [25, 22 - i * 4.4], [25, 17.8 - i * 4.4], [9.4, 17 - i * 1.6]], 1.2, c)),
];
