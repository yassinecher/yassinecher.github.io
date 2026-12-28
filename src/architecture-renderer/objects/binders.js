import { box, group, rod } from "./kit.js";

/** One folder for each project. */
export default [
  box(0, 0, 0, 48, 4, 30, "wood"),
  ...[["clay", 38], ["brass", 34], ["pine", 40], ["cream", 36]].flatMap(([c, h], i) => [box(-18 + i * 9.6, 4, 0, 9, h, 26, c), box(-18 + i * 9.6, 4 + h * 0.52, 13.4, 5, h * 0.3, 1, c === "cream" ? "clay" : "cream"), rod(-18 + i * 9.6, 11, 13.4, 1.9, 1, "ink", "z")]),
  group({ x: 21, y: 4, roll: 13 }, box(0, 0, 0, 8, 35, 26, "plum"), box(0, 19, 13.4, 4.4, 10, 1, "cream"), rod(0, 7, 13.4, 1.9, 1, "ink", "z")),
];
