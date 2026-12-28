import { box, drum, group } from "./kit.js";

/** A voice that everybody hears. */
export default [
  box(4, 0, 0, 24, 3, 16, "wood"),
  box(6, 3, 0, 5, 14, 5, "ink"),
  group({ x: 16, y: 24, roll: 82 }, drum(0, 0, 0, 5, 10, "ink"), drum(0, 10, 0, 6, 22, "clay", 15), drum(0, 32, 0, 16.5, 3, "cream")),
  box(4, 10, 6, 4, 9, 4, "ink"),
];
