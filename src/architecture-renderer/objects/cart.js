import { box, group, panel, rod } from "./kit.js";

/** What the customer has chosen so far. */
export default [
  ...[[-9, -7], [11, -7], [-9, 7], [11, 7]].map(([x, z]) => rod(x, 3.4, z, 3.4, 2.4, "ink", "z")),
  box(1, 7, 0, 26, 2, 16, "ink"),
  box(8, 9, 0, 2, 5, 14, "ink"),
  box(-8, 22, 0, 11, 13, 12, "leaf"),
  box(5, 22, -2, 11, 17, 10, "sand"),
  panel(0, 14, 0, [[-14, 0], [15, 0], [20, 17], [-18, 17]], 20, "clay"),
  ...[-12, -5, 2, 9].map((x) => box(x, 17, 10.4, 2.4, 11, 0.8, "cream")),
  group({ x: 20, y: 28, roll: -20 }, box(0, 0, 0, 2.6, 12, 18, "ink")),
];
