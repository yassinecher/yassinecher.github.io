import { box, group, panel, rod, rounded } from "./kit.js";

/** The disk of the server. */
export default [
  group({ y: 1, z: 6, lean: -18 }, panel(0, 0, 0, rounded(37, 47, 3), 9, "ink"), panel(0, 3, 4.8, rounded(31, 41, 2), 1, "sand"), rod(0, 28, 6, 13.6, 2, "cream", "z"), rod(0, 28, 7.6, 4.4, 2, "clay", "z"), group({ x: 10, y: 8, z: 8, roll: 26 }, box(0, 0, 0, 4, 20, 1.6, "brass")), rod(10, 8, 8.4, 3.6, 3, "brick", "z")),
];
