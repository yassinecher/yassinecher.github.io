import { box } from "./kit.js";

/** Figures over time. */
export default [
  box(0, 0, 0, 47, 3, 20, "wood"),
  ...[[-16.6, 12, "rose"], [-5.6, 22, "clay"], [5.4, 17, "brass"], [16.4, 36, "leaf"]].map(([x, h, c]) => box(x, 3, 0, 9, h, 12, c)),
];
