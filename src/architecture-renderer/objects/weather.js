import { arc, box, group, panel, rod, star } from "./kit.js";

/** Tomorrow's weather. */
export default [
  panel(11, 33, -6, star(12, 15, 11), 3, "brass"),
  rod(11, 33, -4, 9.4, 3, "clay", "z"),
  panel(-2, 10, 3, [...arc(-12, 9, 9, 270, 100, 9), ...arc(-3, 15, 12, 150, 20, 10), ...arc(13, 8, 8, 70, -90, 8)], 10, "cream"),
  ...[-12, -2, 8].map((x, i) => group({ x, y: 1 + (i % 2) * 2, z: 4, roll: -14 }, box(0, 0, 0, 2.6, 6, 2.6, "pine"))),
];
