import { ball, box, drum, group, panel } from "./kit.js";

/** Weighs one emotion against the others and gives each a score. */
export default [
  drum(0, 0, 0, 14, 3.4, "wood"),
  drum(0, 3.4, 0, 2.4, 38, "brass"),
  group({ y: 41, roll: 9 }, box(0, -1.5, 0, 42, 3, 3, "brass")),
  ball(0, 46, 0, 3.6, "brass"),
  ...[[-20, 15, 22, 5.6, "brick"], [20, 21, 22, 4, "leaf"]].flatMap(([x, y, h, r, c]) => [drum(x, y - 2, 0, 7, 3.4, "clay", 10.4), ball(x, y + r + 1, 0, r, c), ...[-1, 1].map((s) => panel(x, y + 1.4, 0, [[s * 9.8, 0], [s * 8.4, 0], [s * -0.6, h], [s * 0.6, h]], 1, "ink"))]),
];
