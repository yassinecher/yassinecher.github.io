import { box } from "./kit.js";

/** Cards that move from one column to the next: tasks. */
export default [
  ...[-18, 18].map((x) => box(x, 0, 0, 3, 46, 3, "wood")),
  box(0, 8, 1, 46, 36, 3, "sand"),
  ...[-14.6, 0, 14.6].map((x) => box(x, 10, 2.9, 12.6, 32, 0.9, "cream")),
  ...[[-14.6, 32, "clay"], [-14.6, 23, "brass"], [-14.6, 14, "rose"], [0, 32, "leaf"], [0, 23, "clay"], [14.6, 32, "brass"]].map(([x, y, c]) => box(x, y, 3.7, 9.6, 7, 0.9, c)),
];
