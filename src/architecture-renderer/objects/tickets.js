import { arc, box, group, panel } from "./kit.js";

/** A subscription: so many hours, until such a date. */
const ticket = (paint) => [panel(0, 0, 0, [[-20, 0], [20, 0], ...arc(20, 9, 3.4, -90, -270, 6), [20, 18], [-20, 18], ...arc(-20, 9, 3.4, 90, -90, 6)], 2.4, paint), box(9, 1.4, 1.5, 1.4, 15, 0.8, "cream"), box(-5, 10.4, 1.5, 19, 3, 0.8, "cream"), box(-7, 4.6, 1.5, 15, 2.4, 0.8, "cream")];
export default [
  box(0, 0, 0, 36, 3, 18, "wood"),
  group({ x: 2, y: 21, z: -4, roll: 14 }, ...ticket("leaf")),
  group({ x: 0, y: 4, z: 3, roll: -8 }, ...ticket("clay")),
];
