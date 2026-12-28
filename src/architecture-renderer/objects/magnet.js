import { arc, box, group, panel } from "./kit.js";

/** Pulls out what is closest: a nearest-neighbour search. */
export default [
  box(0, 0, 0, 34, 3, 16, "wood"),
  panel(0, 21, 0, [...arc(0, 0, 18, 180, 360, 16), [18, 13], [8, 13], ...arc(0, 0, 8, 360, 180, 12), [-8, 13], [-18, 13]], 9, "brick"),
  ...[-13, 13].map((x) => box(x, 34, 0, 10, 8, 9, "cream")),
  ...[[-6, 45, 14], [5, 46.4, -20], [14, 46, 32]].map(([x, y, a]) => group({ x, y, roll: a }, box(0, 0, 0, 8, 2.4, 2.4, "ink"))),
];
