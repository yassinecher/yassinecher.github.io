import { arc, box, circle, group, panel } from "./kit.js";

/** Joy, sadness, fear: the emotion in a sentence. */
const face = [[-15, 14], [-14.4, -2], [-8.6, -13], [0, -17], [8.6, -13], [14.4, -2], [15, 14], [8, 11.6], [0, 11], [-8, 11.6]];
const eye = (x) => panel(x, 2.4, 2.4, circle(3.4, 10, 0, 0, 2.4), 1, "ink");
export default [
  box(0, 0, 0, 32, 3, 18, "wood"),
  ...[[9, -5, 22], [-7, 4, 14]].map(([x, z, h]) => box(x, 3, z, 2.6, h, 2.6, "ink")),
  group({ x: 9, y: 36, z: -4, roll: -9 }, panel(0, 0, 0, face, 4, "plum"), eye(-6), eye(6), panel(0, -10, 2.4, [...arc(0, 0, 7, 0, 180, 8, 5), ...arc(0, 0, 7, 180, 0, 8, 1.6)], 1, "ink")),
  group({ x: -7, y: 24, z: 5, roll: 8 }, panel(0, 0, 0, face, 4, "cream"), eye(-6), eye(6), panel(0, -4, 2.4, [...arc(0, 0, 8, 180, 360, 8, 7), ...arc(0, 0, 8, 0, -180, 8, 1.6)], 1, "brick")),
];
