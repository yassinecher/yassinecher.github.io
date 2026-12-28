import { box, group, panel } from "./kit.js";

/** Something to do: a walk, sport, seeing a friend. */
export default [
  box(0, 0, 0, 47, 5.4, 17, "cream"),
  panel(0, 5.4, 0, [[-23, 0], [23, 0], [23, 24], [12, 26], [6, 17], [-7, 12.4], [-19, 9.6], [-23, 5]], 15, "clay"),
  ...[3, 9].map((x) => panel(x, 5.4, 7.8, [[0, 0], [3.6, 0], [0.4, 12], [-3, 11]], 1, "cream")),
  panel(20.6, 5.4, 0, [[0, 0], [3.4, 0], [3.4, 27], [0, 27]], 15.6, "brick"),
  ...[[-5, 18, 20], [0.4, 20.4, 20], [5, 24.6, 60]].map(([x, y, a]) => group({ x, y, roll: a }, box(0, -1, 0, 1.8, 1.8, 11, "cream"))),
];
