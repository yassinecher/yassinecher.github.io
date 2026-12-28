import { arc, ball, drum, group, panel } from "./kit.js";

/** The name of a town becomes a point on the Earth. */
export default [
  drum(0, 0, 0, 14, 3.4, "wood"),
  drum(0, 3.4, 0, 3, 6, "brass"),
  panel(0, 28, 0, [...arc(0, 0, 22.6, -84, 96, 18), ...arc(0, 0, 20, 96, -84, 18)], 2.6, "brass"),
  ball(0, 28, 0, 18, "glass"),
  group({ y: 28, turn: -42, lean: -20 }, panel(0, 0, 17, [[-8, 0], [-7, 5], [-1, 8], [6, 7], [8, 2], [3, 0], [2, -6], [-2, -8], [-4, -3]], 1.4, "leaf")),
  group({ y: 28, turn: 12, lean: 12 }, panel(0, 0, 17, [[-6, 3], [-2, 8], [5, 7], [7, 0], [3, -8], [-1, -7], [-1, -1]], 1.4, "leaf")),
];
