import { arc, box, group, panel, rod } from "./kit.js";

/** A place on a map. */
export default [
  ...[-1, 0, 1].map((i) => group({ x: i * 14.6, y: 0, z: i % 2 ? 0 : 1.6, turn: i % 2 ? 24 : -24 }, box(0, 0, 0, 16, 34, 1.6, i % 2 ? "leaf" : "sand"))),
  group({ x: -14.6, turn: 24 }, panel(0, 0, 1.4, [[-8, 12], [8, 20], [8, 15], [-8, 7]], 1, "glass")),
  group({ x: 0, z: 1.6, turn: -24 }, panel(0, 0, 1.4, [[-8, 20], [8, 25], [8, 20], [-8, 15]], 1, "glass")),
  group({ x: 14.6, turn: 24 }, panel(0, 0, 1.4, [[-8, 25], [8, 12], [8, 7], [-8, 20]], 1, "glass")),
  panel(4, 17, 7, [[0, 0], ...arc(0, 19, 9.4, -28, 208, 14)], 5, "brick"),
  rod(4, 36, 10, 3.6, 1.4, "cream", "z"),
];
