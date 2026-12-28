import { arc, ball, box, drum, panel } from "./kit.js";

/** Shows what you have, gets a ticket for one door: a session traded for a short token. */
export default [
  box(0, 0, 0, 42, 3, 32, "wood"),
  box(0, 3, 0, 34, 14, 24, "clay"),
  ...[-11.4, 0, 11.4].map((x) => box(x, 3, 12.4, 5.6, 14, 1, "cream")),
  box(0, 17, 1, 38, 2.6, 28, "wood"),
  box(0, 19.6, -10, 34, 15, 4, "clay"),
  drum(0, 19.6, -2, 7, 7, "leaf", 4),
  ball(0, 30, -2, 5, "sand"),
  ...[-15.4, 15.4].map((x) => box(x, 19.6, 10.4, 3.2, 15, 3.2, "cream")),
  box(0, 34.6, 0, 40, 3.4, 30, "cream"),
  panel(0, 38, 9, [[-13, 0], [13, 0], ...arc(13, 4.6, 1.8, -90, -270, 5), [13, 9.2], [-13, 9.2], ...arc(-13, 4.6, 1.8, 90, -90, 5)], 2.6, "brass"),
];
