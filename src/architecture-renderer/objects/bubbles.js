import { panel, rod, rounded } from "./kit.js";

/** Messages between people. */
export default [
  panel(8, 17, -4, [...rounded(32, 25, 5), [-9, 0], [-14, -8]].slice(0, 16).concat([[-4, 0]]), 5, "leaf"),
  panel(-6, 7, 5, [[-15, 0], [-12, -7], [-4, 0], ...rounded(36, 24, 5)], 5, "cream"),
  ...[-15, -6, 3].map((x) => rod(x, 19, 8, 2.5, 1.4, "clay", "z")),
];
