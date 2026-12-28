import { arc, box, group, panel, rod } from "./kit.js";

/** A needle that says how much. */
export default [
  box(0, 0, 0, 48, 5, 20, "wood"),
  panel(0, 5, 0, arc(0, 0, 23.6, 0, 180, 22), 13, "cream"),
  ...[[122, 180, "leaf"], [62, 118, "brass"], [0, 58, "brick"]].map(([a, b, c]) => panel(0, 6.4, 7, [...arc(0, 0, 20.6, a, b, 6), ...arc(0, 0, 14, b, a, 6)], 1, c)),
  group({ y: 7.4, z: 8.4, roll: -34 }, panel(0, 0, 0, [[-1.8, 0], [1.8, 0], [0.5, 18], [-0.5, 18]], 1.4, "ink")),
  rod(0, 8, 8.8, 3.6, 3, "ink", "z"),
];
