import { ball, box, drum } from "./kit.js";

/** A voice: an interview said out loud. */
export default [
  drum(0, 0, 0, 13.4, 3.4, "ink"),
  drum(0, 3.4, 0, 2.2, 14, "sand"),
  drum(0, 17, 0, 5, 14, "clay", 8.4),
  drum(0, 31, 0, 9.8, 3, "brass"),
  ball(0, 41, 0, 10.4, "cream"),
  drum(0, 41, 0, 10.7, 1.4, "clay"),
  box(0, 22, 7, 3, 5, 2, "ink"),
];
