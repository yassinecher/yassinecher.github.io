import { arc, box, panel, rod } from "./kit.js";

/** Three lights: it says who may pass, or who is there. */
export default [
  box(0, 0, 0, 26, 4, 18, "wood"),
  box(0, 4, 0, 5, 5, 5, "ink"),
  box(0, 9, 0, 20, 41, 13, "ink"),
  ...[[42.6, "brick"], [29.6, "brass"], [16.6, "leaf"]].flatMap(([y, c]) => [rod(0, y, 7, 5.2, 2, c, "z"), panel(0, y, 9, [...arc(0, 0, 6.8, 0, 180, 8), ...arc(0, 0, 5.4, 180, 0, 8)], 5, "ink")]),
];
