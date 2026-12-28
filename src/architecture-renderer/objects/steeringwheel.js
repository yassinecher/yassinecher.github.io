import { box, circle, group, panel, rod } from "./kit.js";

/** A learner at the wheel. */
export default [
  box(0, 0, -4, 24, 4, 16, "ink"),
  group({ y: 3, z: -4, lean: -22 }, box(0, 0, -2, 5, 24, 5, "ink"), panel(0, 25, 2, circle(20, 26), 4.4, "wood", [circle(15.6, 24)]), panel(0, 25, 2.4, [[-16.4, -2], [16.4, -2], [16.4, 3], [-16.4, 3]], 3, "sand"), panel(0, 9, 2.4, [[-2.4, 0], [2.4, 0], [2.4, 15], [-2.4, 15]], 3, "sand"), rod(0, 25.4, 4, 5, 3, "brick", "z")),
];
