import { arc, ball, drum, group, panel, rod } from "./kit.js";

/** The one who types, drinks coffee and looks up when somebody comes. */
export default [
  drum(0, 0, 0, 16, 3.4, "wood"),
  drum(0, 3.4, 0, 13, 19, "pine", 6.4),
  ball(0, 35, -2, 11.4, "ink"),
  ball(0, 31.6, 2, 10, "sand"),
  ...[-3.6, 3.6].map((x) => rod(x, 33.6, 11.6, 1.3, 1, "ink", "z")),
  panel(0, 27.4, 11, [...arc(0, 0, 5, 180, 360, 8, 4), ...arc(0, 0, 5, 0, -180, 8, 1)], 1, "ink"),
  group({ x: -14, y: 8, z: 11 }, drum(0, 0, 0, 5, 9, "cream", 5.4), drum(0, 9, 0, 4.2, 0.4, "wood"), panel(-6, 1.4, 0, [...arc(0, 3, 3.4, 90, 270, 6), ...arc(0, 3, 1.8, 270, 90, 6)], 1.6, "cream")),
];
