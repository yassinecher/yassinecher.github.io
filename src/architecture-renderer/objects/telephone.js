import { box, group, profile, rod } from "./kit.js";

/** A conversation, live. */
export default [
  profile(0, 0, 0, [[-14, 0], [16, 0], [16, 6], [2, 22], [-14, 22]], 40, "brick"),
  group({ y: 13, z: 9.4, lean: -49 }, rod(0, 0, 0, 9, 2.4, "cream", "z"), rod(0, 0, 1.6, 3.4, 1.4, "brass", "z")),
  ...[-11, 11].map((x) => box(x, 22, -5, 5, 4, 9, "ink")),
  box(0, 27, -5, 40, 5, 7, "ink"),
  ...[-18, 18].map((x) => rod(x, 26, -5, 7, 9, "ink")),
];
