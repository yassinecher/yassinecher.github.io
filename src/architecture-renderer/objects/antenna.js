import { ball, box, drum, group } from "./kit.js";

/** Sends and receives, live. */
export default [
  box(3, 0, 0, 30, 3, 24, "wood"),
  drum(5, 3, 0, 3.4, 15, "ink"),
  group({ x: 7, y: 20, roll: 44 }, drum(0, 0, 0, 4, 9, "clay", 20), drum(0, 9, 0, 20.6, 2, "cream"), drum(0, 11, 0, 13, 0.5, "sand"), drum(0, 11.5, 0, 1.5, 11, "ink"), ball(0, 24, 0, 3.2, "brick")),
];
