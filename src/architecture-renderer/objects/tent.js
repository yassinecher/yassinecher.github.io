import { box, circle, panel, slab } from "./kit.js";

/** Things to do, and where: events and activities. */
export default [
  slab(0, 0, 0, circle(24, 20, 0, 0, 20), 2, "leaf"),
  panel(0, 2, 0, [[-19, 0], [19, 0], [0, 31]], 30, "clay"),
  panel(0, 2, 15.4, [[-8, 0], [8, 0], [0, 23]], 1.2, "ink"),
  panel(0, 2, 16, [[-19, 0], [-14.4, 0], [0.4, 25.6], [-1.6, 28.6]], 1.6, "cream"),
  panel(0, 2, 16, [[19, 0], [14.4, 0], [-0.4, 25.6], [1.6, 28.6]], 1.6, "cream"),
  box(0, 33, 14, 1.6, 12, 1.6, "ink"),
  panel(0.8, 38, 14, [[0, 0], [11, 3.4], [0, 7]], 1.4, "brass"),
];
