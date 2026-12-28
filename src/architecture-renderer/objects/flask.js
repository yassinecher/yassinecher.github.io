import { ball, drum } from "./kit.js";

/** An experiment: three methods, compared. */
export default [
  drum(0, 0, 0, 20, 3, "wood"),
  drum(0, 3, 0, 18, 11, "clay", 12.6),
  drum(0, 14, 0, 12.6, 12, "glass", 6),
  drum(0, 26, 0, 6, 11, "glass"),
  drum(0, 37, 0, 7.8, 3, "cream"),
  ball(-3, 44, 0, 3.2, "brass"),
  ball(5, 48, 0, 2.4, "rose"),
];
