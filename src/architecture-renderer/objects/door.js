import { ball, box, group, panel } from "./kit.js";

/** The only door to the projects. */
export default [
  box(0, 0, 0, 40, 3, 24, "wood"),
  panel(0, 3, -4, [[-18, 0], [18, 0], [18, 47], [-18, 47]], 7, "wood", [[[-12.4, 0], [12.4, 0], [12.4, 41], [-12.4, 41]]]),
  box(0, 3, -6, 24.6, 41, 1, "brass"),
  group({ x: 12, y: 3.4, z: -1, turn: 232 }, box(11.6, 0, 0, 23, 40, 2.6, "clay"), box(11.6, 22, -1.6, 15, 13, 1, "brick"), box(11.6, 5, -1.6, 15, 12, 1, "brick"), ball(20.4, 19, -3, 1.9, "brass")),
];
