import { arc, box, group, panel, rod } from "./kit.js";

/** A search. */
export default [
  group({ y: 3, roll: -38 }, box(0, -4, 0, 7, 22, 7, "wood"), box(0, 17, 0, 5, 4, 5, "brass"), rod(0, 35, 0, 15.6, 6, "ink", "z"), rod(0, 35, 2.4, 12.4, 2.4, "glass", "z"), panel(0, 35, 3.8, [...arc(0, 0, 9, 200, 110, 6), ...arc(0, 0, 6.6, 110, 200, 6)], 0.8, "cream")),
];
