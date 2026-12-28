import { box, rod } from "./kit.js";

/** Film in, pictures and sound out: a pitch turned into measures. */
export default [
  ...[-9, 9].map((x) => box(x, 0, 0, 4, 9, 12, "ink")),
  box(0, 9, 0, 30, 17, 16, "pine"),
  rod(-19, 19, 0, 5.5, 9, "ink"),
  rod(-24, 19, 0, 6.5, 2, "brass"),
  box(5, 13, 8.4, 11, 8, 1, "cream"),
  ...[[-8, 35], [10, 33]].flatMap(([x, y]) => [rod(x, y, 0, 8.5, 4, "clay", "z"), rod(x, y, 2.4, 2.6, 1.4, "ink", "z"), ...[90, 210, 330].map((a) => rod(x + Math.cos((a * Math.PI) / 180) * 5.4, y + Math.sin((a * Math.PI) / 180) * 5.4, 2.4, 1.8, 1, "cream", "z"))]),
];
